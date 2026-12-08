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

const activeSection = ref<EditorSection>("overview");
const editorBody = ref<HTMLElement>();
const currentSection = computed(() => editorSections.find((section) => section.id === activeSection.value)!);

const menuTabs = [
  { id: "bar", name: "Бар", icon: "glass", label: "Меню бара" },
  { id: "kitchen", name: "Кухня", icon: "utensils", label: "Меню кухни" },
] as const;
const activeMenu = ref<typeof menuTabs[number]["id"]>("bar");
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

const showSection = async (section: EditorSection) => {
  activeSection.value = section;
  await nextTick();
  editorBody.value?.scrollIntoView({ behavior: "smooth", block: "start" });
  editorBody.value?.focus({ preventScroll: true });
};

const saveChanges = async () => {
  if (!formContent.value || pendingUploads.value || mapStatus.value === "loading") return;
  if (mapStatus.value === "error") {
    await showSection("location");
    return;
  }
  if (!canManageVenue(user.value, props.slug)) {
    saveError.value = "Доступно управление только своим заведением.";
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
    await showSection(issues.value[0]!.section);
    return;
  }
  try {
    const slugChanged = content.venue.slug !== savedVenueSlug.value;
    save(content, props.slug);
    savedSnapshot.value = JSON.stringify(content);
    savedVenueName.value = content.venue.name;
    savedVenueSlug.value = content.venue.slug;
    formContent.value = content;
    push("Изменения сохранены. Страница заведения обновлена.");
    if (slugChanged) emit("slugChanged", content.venue.slug);
  } catch {
    saveError.value =
      "Не удалось сохранить изменения. Возможно, закончилось место в браузере. Уменьшите количество загруженных фото. Ваши правки остаются в форме.";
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
  <div class="container-x pt-7 pb-10 sm:pt-10">
    <div v-if="!isReady" class="card mt-8 p-8" role="status">Загружаем ваши данные…</div>

    <div v-else-if="!formContent" class="card mt-8 p-8">
      <h1 class="text-2xl">Заведение не найдено</h1>

      <p class="mt-3 text-muted">Проверьте привязку заведения к вашему аккаунту или обратитесь в поддержку.</p>
    </div>
    <template v-else>
      <header class="mt-6 mb-6 flex flex-wrap items-end justify-between gap-4">
        <div class="min-w-0">
          <p class="mb-3 text-sm text-accent-text">Кабинет заведения</p>
          <h1 class="h-display text-4xl wrap-break-word sm:text-5xl">{{ savedVenueName || "Новое место" }}</h1>
        </div>

        <NuxtLink :to="`/venues/${savedVenueSlug}`" target="_blank" class="pill bg-[#4a4a4a] px-4 py-2.5 font-semibold hover:bg-[#555555]">
          Открыть страницу
        </NuxtLink>
      </header>

      <p v-if="storageError" role="alert" class="mb-5 text-sm text-accent-text">{{ storageError }}</p>

      <div class="grid grid-cols-1 items-start gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8">
        <aside class="min-w-0">
          <nav aria-label="Разделы редактора" class="card scroll-x gap-1 p-2 lg:flex-col">
            <button
              v-for="section in editorSections"
              :key="section.id"
              type="button"
              :aria-current="activeSection === section.id ? 'step' : undefined"
              class="flex min-h-11 shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition-colors"
              :class="activeSection === section.id ? 'bg-white/8 text-white' : 'text-muted hover:bg-white/4 hover:text-white'"
              @click="showSection(section.id)"
            >
              <span class="flex-1 whitespace-nowrap">{{ section.name }}</span>
              <span v-if="issues.some((issue) => issue.section === section.id)" class="text-accent-text" aria-label="Есть ошибки">!</span>
            </button>
          </nav>
        </aside>

        <div ref="editorBody" tabindex="-1" class="min-w-0 scroll-mt-28 outline-none">
          <div v-if="issues.length || saveError" role="alert" class="mb-5 rounded-2xl border border-accent/40 bg-accent-deep p-5">
            <h2 class="font-medium">{{ saveError ? "Изменения пока не сохранены" : "Осталось кое-что проверить" }}</h2>

            <p v-if="saveError" class="mt-2 text-sm leading-relaxed">{{ saveError }}</p>

            <ul v-else class="mt-3 space-y-2">
              <li v-for="(issue, index) in issues" :key="index">
                <button
                  type="button"
                  class="text-left text-sm underline decoration-white/30 underline-offset-4 hover:text-sand"
                  @click="showSection(issue.section)"
                >
                  {{ issue.message }}
                </button>
              </li>
            </ul>
          </div>

          <form class="card p-4 sm:p-5 lg:p-6" novalidate @submit.prevent="saveChanges">
            <div class="mb-5 border-b border-line pb-4">
              <h2 class="text-xl font-medium">{{ currentSection.name }}</h2>
            </div>

            <VenueDetailsEditor
              v-if="['overview', 'location', 'hours'].includes(activeSection)"
              v-model="formContent.venue"
              :section="activeSection"
              @map-status="mapStatus = $event"
            />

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
              <div role="tablist" aria-label="Меню заведения" class="grid grid-cols-2 gap-1 rounded-xl border border-line bg-black/20 p-1 sm:inline-grid">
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
                  <UiIcon :name="tab.icon" :size="17" :class="{ 'text-accent-text': activeMenu === tab.id }" />
                  <span>{{ tab.name }}</span>
                  <span class="rounded-md bg-white/8 px-1.5 py-0.5 text-xs tabular-nums" :aria-label="`Страниц: ${formContent.venue.menu[tab.id].length}`">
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
              <div class="rounded-2xl bg-white/4 p-3 sm:p-4">
                <EditorField label="Депозит на гостя, ₽" hint="0 — без депозита" required class="sm:max-w-xs">
                  <input v-model.number="formContent.venue.booking.deposit" type="number" min="0" class="field" />
                </EditorField>
              </div>

              <div>
                <h3 class="mb-3 text-sm font-medium">Условия бронирования</h3>

                <EditorList
                  v-model="formContent.venue.booking.conditions"
                  label="Условие"
                  placeholder="Например, бронь сохраняется 15 минут после указанного времени"
                />
              </div>
            </div>

            <VenueEventsEditor v-else-if="activeSection === 'events'" v-model="formContent.events" :venue-slug="formContent.venue.slug" />

            <div v-else-if="activeSection === 'rules'" class="space-y-5">
              <EditorList v-model="formContent.venue.rules" label="Правило" placeholder="Например, вход на мероприятия с 18 лет" />
            </div>

            <div class="mt-5 flex justify-end border-t border-line pt-4">
              <button
                type="submit"
                class="btn-primary min-h-11 w-full px-5 py-3 text-sm sm:w-auto"
                :disabled="!dirty || !!pendingUploads || mapStatus === 'loading'"
              >
                Сохранить
              </button>
            </div>

            <p v-if="pendingUploads" role="status" class="mt-3 text-sm text-muted">Обрабатываем фотографии…</p>
          </form>
        </div>
      </div>
    </template>
  </div>
</template>
