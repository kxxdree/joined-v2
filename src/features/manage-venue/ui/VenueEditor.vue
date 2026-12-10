<script setup lang="ts">
import { useEventCatalog } from "@entities/event";
import { canManageVenue, useSession } from "@entities/session";
import { useVenueCatalog } from "@entities/venue";
import { useToast } from "@shared/lib";
import { UiIcon } from "@shared/ui";
import { cloneContent, editorSections, validateContent, type ContentIssue, type EditorSection, type VenueContent } from "../model/content";
import { useVenueWorkspace } from "../model/workspace";
import EditorField from "./EditorField.vue";
import EditorList from "./EditorList.vue";
import EditorMedia from "./EditorMedia.vue";
import VenueDetailsEditor from "./VenueDetailsEditor.vue";
import VenueEventsEditor from "./VenueEventsEditor.vue";

const props = defineProps<{ slug: string }>();
const emit = defineEmits<{ slugChanged: [slug: string] }>();

const { getVenue } = useVenueCatalog();
const { events } = useEventCatalog();
const { save, isReady, storageError } = useVenueWorkspace();
const { push } = useToast();
const { user } = useSession();

const formContent = ref<VenueContent>();
const savedSnapshot = ref("");
const savedVenueName = ref("");
const savedVenueSlug = ref("");
const dirty = computed(() => !!formContent.value && JSON.stringify(formContent.value) !== savedSnapshot.value);

const activeSection = ref<EditorSection>("events");
const sectionHeading = ref<HTMLElement>();
const errorSummary = ref<HTMLElement>();
const sectionHeadingId = useId();
const sectionIcons: Record<EditorSection, string> = {
  overview: "info",
  location: "pin",
  hours: "clock",
  media: "image",
  menu: "utensils",
  booking: "calendar",
  events: "music",
  rules: "list",
};
const currentSection = computed(() => editorSections.find((section) => section.id === activeSection.value)!);

const menuTabs = [
  { id: "bar", name: "Бар", icon: "glass", label: "Меню бара" },
  { id: "kitchen", name: "Кухня", icon: "utensils", label: "Меню кухни" },
] as const;
const activeMenu = ref<(typeof menuTabs)[number]["id"]>("bar");
const menuTabsId = useId();

const focusMenuTab = (event: KeyboardEvent) => {
  const buttons = (event.currentTarget as HTMLButtonElement).parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
  const index = event.key === "Home" ? 0 : event.key === "End" ? 1 : activeMenu.value === "bar" ? 1 : 0;
  activeMenu.value = menuTabs[index]!.id;
  buttons?.[index]?.focus();
};

const issues = ref<ContentIssue[]>([]);
const saveError = ref("");
const pendingUploads = ref(0);
const mapStatus = ref<"ready" | "loading" | "error">("ready");
const saveStatus = computed(() => {
  if (pendingUploads.value) return "Обрабатываем фотографии…";
  if (mapStatus.value === "loading") return "Определяем точку на карте…";
  if (mapStatus.value === "error") return "Проверьте ссылку на Яндекс Карты";
  return dirty.value ? "Есть несохранённые изменения" : "Все изменения сохранены";
});

provide("venue-editor-upload-count", pendingUploads);

const initialize = () => {
  if (!canManageVenue(user.value, props.slug)) return;
  const venue = getVenue(props.slug);
  if (!venue) return;
  const content = { venue: cloneContent(venue), events: cloneContent(events.value.filter((event) => event.venue === venue.slug)) };
  savedSnapshot.value = JSON.stringify(content);
  savedVenueName.value = content.venue.name;
  savedVenueSlug.value = content.venue.slug;
  formContent.value = content;
};

watch(
  isReady,
  (ready) => {
    if (ready && import.meta.client) initialize();
  },
  { immediate: true },
);

const showSection = async (section: EditorSection, focusError = false) => {
  activeSection.value = section;
  await nextTick();
  const target = focusError ? errorSummary.value : sectionHeading.value;
  target?.scrollIntoView({ behavior: "instant", block: "nearest" });
  target?.focus({ preventScroll: true });
};

const saveChanges = async () => {
  if (!formContent.value || pendingUploads.value || mapStatus.value === "loading") return;

  if (mapStatus.value === "error") {
    await showSection("location");
    return;
  }

  if (!canManageVenue(user.value, props.slug)) {
    saveError.value = "Доступно управление только своим заведением.";
    await showSection(activeSection.value, true);
    return;
  }

  saveError.value = "";
  const content = cloneContent(formContent.value);
  content.events.forEach((event) => {
    event.venue = content.venue.slug;
  });

  issues.value = validateContent(content);
  const existingVenue = getVenue(content.venue.slug);

  if (existingVenue && existingVenue.slug !== savedVenueSlug.value)
    issues.value.unshift({ section: "overview", message: "Этот адрес страницы уже занят. Выберите другой." });

  if (issues.value.length) {
    await showSection(issues.value[0]!.section, true);
    return;
  }

  try {
    const slugChanged = content.venue.slug !== savedVenueSlug.value;
    save(content, props.slug);
    savedSnapshot.value = JSON.stringify(content);
    savedVenueName.value = content.venue.name;
    savedVenueSlug.value = content.venue.slug;
    formContent.value = content;
    push("Изменения сохранены");
    if (slugChanged) emit("slugChanged", content.venue.slug);
  } catch {
    saveError.value =
      "Не удалось сохранить изменения. Возможно, закончилось место в браузере. Уменьшите количество загруженных фото. Ваши правки остаются в форме.";
    await showSection(activeSection.value, true);
  }
};

const beforeUnload = (event: BeforeUnloadEvent) => {
  if (!dirty.value && !pendingUploads.value) return;
  event.preventDefault();
  event.returnValue = "";
};

onBeforeRouteLeave(() => {
  if (pendingUploads.value) return window.confirm("Фотографии ещё обрабатываются. Выйти и прервать загрузку?");
  if (!dirty.value) return true;
  return window.confirm("Изменения ещё не сохранены на странице заведения. Выйти из редактора?");
});

onMounted(() => window.addEventListener("beforeunload", beforeUnload));

onBeforeUnmount(() => {
  window.removeEventListener("beforeunload", beforeUnload);
});

useHead({ title: computed(() => `${savedVenueName.value || "Заведение"} · Кабинет — Joined`) });
</script>

<template>
  <div v-if="!formContent" class="card glass-neutral p-6 sm:p-8">
    <h1 class="text-2xl">Заведение не найдено</h1>

    <p class="mt-3 text-muted">Проверьте привязку заведения к вашему аккаунту или обратитесь в поддержку.</p>
  </div>
  <template v-else>
    <header class="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 sm:mb-8">
      <div class="min-w-0">
        <NuxtLink to="/venues" class="mb-2 inline-flex min-h-11 items-center gap-2 text-sm text-muted transition-colors hover:text-white">
          <UiIcon name="arrow-right" :size="16" class="rotate-180" />
          Перейти в каталог
        </NuxtLink>
        <p class="mb-2 text-sm text-muted">Кабинет заведения</p>
        <h1 class="h-display text-3xl leading-tight! wrap-anywhere! sm:text-5xl">{{ savedVenueName || "Новое место" }}</h1>
      </div>

      <NuxtLink :to="`/venues/${savedVenueSlug}`" target="_blank" class="btn-dark btn-dark-solid min-h-11 max-w-full whitespace-normal">
        Открыть публичную страницу
        <UiIcon name="arrow-up-right" :size="16" />
        <span class="sr-only">(новая вкладка)</span>
      </NuxtLink>
    </header>

    <p v-if="storageError" role="alert" class="mb-4 rounded-xl border border-line bg-white/8 p-4 text-sm text-soft">
      {{ storageError }}
    </p>

    <div class="card glass-neutral">
      <nav aria-label="Разделы редактора" class="grid grid-cols-2 gap-1 border-b border-line p-2 sm:p-3 md:grid-cols-4">
        <button
          v-for="section in editorSections"
          :key="section.id"
          type="button"
          :aria-current="activeSection === section.id ? 'true' : undefined"
          class="flex min-h-11 min-w-0 items-center gap-2 rounded-lg border px-2 py-2 text-left text-sm transition-colors sm:px-3"
          :class="
            activeSection === section.id
              ? 'border-line bg-white/10 text-white'
              : 'border-transparent text-muted hover:bg-white/8 hover:text-white'
          "
          @click="showSection(section.id)"
        >
          <UiIcon :name="sectionIcons[section.id]" :size="17" class="max-[359px]:hidden" />
          <span class="min-w-0 flex-1 wrap-anywhere">{{ section.name }}</span>
          <template v-if="issues.some((issue) => issue.section === section.id)">
            <UiIcon name="info" :size="16" class="text-white" />
            <span class="sr-only">Есть ошибки</span>
          </template>
        </button>
      </nav>

      <form class="min-w-0" :aria-labelledby="sectionHeadingId" novalidate @submit.prevent="saveChanges">
        <div class="border-b border-line px-4 py-4 sm:px-8 sm:py-5">
          <h2 :id="sectionHeadingId" ref="sectionHeading" tabindex="-1" class="scroll-mt-28 scroll-mb-6 text-xl font-medium sm:text-2xl">
            {{ currentSection.name }}
          </h2>
        </div>

        <div class="dashboard-fields min-w-0 space-y-6 px-4 py-5 sm:px-8 sm:py-6">
          <div
            v-if="issues.length || saveError"
            ref="errorSummary"
            tabindex="-1"
            role="alert"
            class="scroll-mt-28 scroll-mb-6 rounded-xl border border-line bg-white/8 p-4"
          >
            <h3 class="font-medium">{{ saveError ? "Изменения пока не сохранены" : "Проверьте поля перед сохранением" }}</h3>

            <p v-if="saveError" class="mt-2 text-sm leading-relaxed">{{ saveError }}</p>

            <ul v-else class="mt-3 space-y-2">
              <li v-for="(issue, index) in issues" :key="index">
                <button
                  type="button"
                  class="text-left text-sm text-soft underline decoration-white/40 underline-offset-4 hover:text-white"
                  @click="showSection(issue.section)"
                >
                  {{ issue.message }}
                </button>
              </li>
            </ul>
          </div>

          <VenueDetailsEditor v-model="formContent.venue" :section="activeSection" @map-status="mapStatus = $event" />

          <div v-show="activeSection === 'media'" class="space-y-6">
            <div>
              <div class="mb-3 space-y-1">
                <h3 class="text-base font-semibold">Обложка <span class="text-accent-text" aria-label="Обязательно">*</span></h3>
                <p class="text-xs leading-relaxed text-muted sm:text-sm">Главное фото на странице заведения и в каталоге.</p>
              </div>

              <EditorMedia
                :model-value="formContent.venue.photo ? [formContent.venue.photo] : []"
                single
                label="Обложка заведения"
                @update:model-value="formContent.venue.photo = $event[0] ?? ''"
              />
            </div>

            <div class="border-t border-line pt-5">
              <div class="mb-3 flex flex-wrap items-baseline gap-2">
                <h3 class="text-base font-semibold">Галерея</h3>
                <span class="text-xs text-muted tabular-nums">{{ formContent.venue.gallery.length }} фото</span>
              </div>

              <EditorMedia v-model="formContent.venue.gallery" label="Галерея заведения" gallery />
            </div>
          </div>

          <div v-show="activeSection === 'menu'" class="space-y-4">
            <div
              role="tablist"
              aria-label="Меню заведения"
              class="grid grid-cols-2 gap-1 rounded-xl border border-line bg-black/20 p-1 sm:inline-grid"
            >
              <button
                v-for="tab in menuTabs"
                :id="`${menuTabsId}-tab-${tab.id}`"
                :key="tab.id"
                type="button"
                role="tab"
                class="flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-lg px-2 py-2.5 text-sm font-medium transition-colors sm:px-4"
                :class="activeMenu === tab.id ? 'bg-white/10 text-white' : 'text-muted hover:bg-white/5 hover:text-white'"
                :aria-selected="activeMenu === tab.id"
                :aria-controls="`${menuTabsId}-panel-${tab.id}`"
                :tabindex="activeMenu === tab.id ? 0 : -1"
                @click="activeMenu = tab.id"
                @keydown.left.prevent="focusMenuTab"
                @keydown.right.prevent="focusMenuTab"
                @keydown.home.prevent="focusMenuTab"
                @keydown.end.prevent="focusMenuTab"
              >
                <UiIcon :name="tab.icon" :size="17" />
                <span>{{ tab.name }}</span>
                <span
                  class="rounded-md bg-white/8 px-1.5 py-0.5 text-xs tabular-nums"
                  :aria-label="`Страниц: ${formContent.venue.menu[tab.id].length}`"
                >
                  {{ formContent.venue.menu[tab.id].length }}
                </span>
              </button>
            </div>

            <div
              v-for="tab in menuTabs"
              :id="`${menuTabsId}-panel-${tab.id}`"
              :key="tab.id"
              v-show="activeMenu === tab.id"
              role="tabpanel"
              :aria-labelledby="`${menuTabsId}-tab-${tab.id}`"
              tabindex="0"
              class="min-w-0 rounded-xl"
            >
              <EditorMedia v-model="formContent.venue.menu[tab.id]" :label="tab.label" pages />
            </div>
          </div>

          <div v-if="activeSection === 'booking'" class="space-y-5">
            <EditorField label="Депозит на гостя, ₽" hint="0 — без депозита" required class="sm:max-w-xs">
              <input v-model.number="formContent.venue.booking.deposit" type="number" min="0" class="field" aria-required="true" />
            </EditorField>

            <div>
              <h3 class="mb-3 text-sm font-medium">Условия бронирования</h3>

              <EditorList
                v-model="formContent.venue.booking.conditions"
                label="Условие"
                placeholder="Например, бронь сохраняется 15 минут после указанного времени"
              />
            </div>
          </div>

          <VenueEventsEditor v-show="activeSection === 'events'" v-model="formContent.events" :venue-slug="formContent.venue.slug" />

          <div v-if="activeSection === 'rules'">
            <EditorList v-model="formContent.venue.rules" label="Правило" placeholder="Например, вход на мероприятия с 18 лет" />
          </div>
        </div>

        <div class="flex flex-col gap-3 border-t border-line px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-5">
          <p role="status" class="flex items-center gap-2 text-sm" :class="mapStatus === 'error' ? 'text-white' : 'text-muted'">
            <UiIcon v-if="!dirty && !pendingUploads && mapStatus === 'ready'" name="check" :size="17" />
            {{ saveStatus }}
          </p>
          <button
            type="submit"
            class="btn-primary min-h-11 w-full px-5 py-3 text-ink sm:w-auto"
            :disabled="!dirty || !!pendingUploads || mapStatus === 'loading'"
          >
            Сохранить
          </button>
        </div>
      </form>
    </div>
  </template>
</template>

<style scoped>
.dashboard-fields :deep(.field),
.dashboard-fields :deep(.editor-select > .pill) {
  min-width: 0;
  min-height: 2.75rem;
  border: 1px solid rgb(255 255 255 / 0.18);
  background-color: rgb(36 36 36);
}

.dashboard-fields :deep(.field:hover:enabled),
.dashboard-fields :deep(.editor-select > .pill:hover) {
  background-color: rgb(44 44 44);
}

.dashboard-fields :deep(.editor-select > .pill[aria-expanded="true"]),
.dashboard-fields :deep(.field[aria-invalid="true"]) {
  border-color: rgb(255 255 255 / 0.4);
}

.dashboard-fields :deep(.field:focus) {
  border-color: rgb(255 255 255 / 0.62);
  box-shadow: none;
}

.dashboard-fields :deep(textarea.field) {
  resize: vertical;
}
</style>
