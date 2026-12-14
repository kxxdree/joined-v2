<script setup lang="ts">
import { useCollectiveCatalog } from "@entities/collective";
import { isUpcoming, useEventCatalog } from "@entities/event";
import { managedCollectiveSlug, useSession } from "@entities/session";
import { ShareButton } from "@features/share";
import { genreName } from "@shared/config";
import { UiEmpty, UiIcon, UiPhoto, UiPhotoGallery } from "@shared/ui";
import { EventPosters } from "@widgets/event-posters";
import { EventStories } from "@widgets/event-stories";

const route = useRoute();
const { getCollective } = useCollectiveCatalog();
const { user } = useSession();
const { events } = useEventCatalog();

const collective = computed(() => getCollective(String(route.params.slug)));
const canEdit = computed(() => !!collective.value && collective.value.slug === managedCollectiveSlug(user.value));

watch(
  collective,
  (value) => {
    if (!value) throw createError({ statusCode: 404, statusMessage: "Объединение не найдено" });
  },
  { immediate: true },
);

const collectiveEvents = computed(() =>
  events.value.filter((event) => event.collectives?.includes(collective.value?.slug ?? "") && isUpcoming(event)),
);
const storyId = ref<string | null>(null);

const tabs = [
  { id: "schedule", name: "Афиша" },
  { id: "about", name: "Об объединении" },
  { id: "gallery", name: "Галерея" },
  { id: "contacts", name: "Контакты" },
] as const;

type TabId = (typeof tabs)[number]["id"];
const tab = computed<TabId>(() => tabs.find((item) => item.id === route.query.tab)?.id ?? "schedule");
const selectTab = (id: TabId) => navigateTo({ query: { ...route.query, tab: id } }, { replace: true });
const tabTrack = ref<HTMLElement>();

watch([tab, tabTrack], async () => {
  await nextTick();
  const track = tabTrack.value;
  const selected = track?.querySelector<HTMLElement>('[aria-selected="true"]');
  if (track && selected)
    track.scrollTo({ left: selected.offsetLeft - (track.clientWidth - selected.offsetWidth) / 2, behavior: "instant" });
});

const onTabKeydown = async (event: KeyboardEvent, index: number) => {
  const directions: Record<string, number> = {
    ArrowRight: (index + 1) % tabs.length,
    ArrowLeft: (index - 1 + tabs.length) % tabs.length,
    Home: 0,
    End: tabs.length - 1,
  };
  const next = directions[event.key];
  if (next === undefined) return;
  event.preventDefault();
  await selectTab(tabs[next]!.id);
  await nextTick();
  tabTrack.value?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus();
};

const contacts = computed(() => {
  const value = collective.value?.contacts;
  return [
    ...(value?.email ? [{ name: value.email, href: `mailto:${value.email}`, icon: "mail", external: false }] : []),
    ...(value?.telegram ? [{ name: "Telegram", href: value.telegram, icon: "telegram", external: true }] : []),
    ...(value?.vk ? [{ name: "ВКонтакте", href: value.vk, icon: "vk", external: true }] : []),
  ];
});

useHead(() => ({
  title: `${collective.value?.name ?? "Объединение"} - Joined`,
  meta: [{ name: "description", content: collective.value?.short ?? "" }],
}));
</script>

<template>
  <div v-if="collective">
    <section class="container-x pt-6">
      <div class="mb-5 flex flex-wrap items-center justify-between gap-2">
        <NuxtLink to="/collectives" class="btn-dark min-h-11 bg-[#222225] pl-3 hover:bg-[#303033]"
          ><UiIcon name="chevron-left" :size="16" /> Все объединения</NuxtLink
        >
        <NuxtLink v-if="canEdit" :to="`/collectives/edit/${collective.slug}`" class="btn-dark btn-dark-solid min-h-11">
          <UiIcon name="edit" :size="16" /> Редактировать объединение
        </NuxtLink>
      </div>
      <article class="rim relative overflow-hidden rounded-4xl bg-ink">
        <div class="relative aspect-4/5 sm:aspect-video lg:aspect-21/9">
          <UiPhoto :src="collective.photo" :alt="collective.name" class="absolute inset-0 h-full w-full" />
          <div class="pointer-events-none absolute inset-0 bg-black/30" />
          <div class="pointer-events-none absolute inset-0 bg-linear-to-b from-black/10 via-transparent to-ink" />
        </div>
        <div class="p-6 sm:px-10 sm:pb-10 lg:px-14">
          <div class="flex items-start justify-between gap-4">
            <h1 class="h-display mb-4 min-w-0 text-4xl font-bold wrap-break-word lowercase sm:text-6xl lg:text-7xl">
              {{ collective.name }}
            </h1>
            <ShareButton :title="collective.name" class="shrink-0" />
          </div>
          <p class="max-w-2xl text-white/85 sm:text-lg">{{ collective.short }}</p>
          <p class="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold tracking-wider uppercase">
            <span class="text-accent-text">DJ-объединение</span>
            <span v-for="genre in collective.genres" :key="genre">{{ genreName(genre) }}</span>
          </p>
        </div>
      </article>
    </section>
    <nav class="container-x mt-6" aria-label="Разделы объединения">
      <div class="card overflow-hidden rounded-2xl">
        <div
          ref="tabTrack"
          role="tablist"
          aria-label="Разделы объединения"
          class="relative flex gap-1 overflow-x-auto overscroll-x-contain p-1.5 scrollbar-none [&::-webkit-scrollbar]:hidden"
        >
          <button
            v-for="(item, index) in tabs"
            :id="`collective-tab-${item.id}`"
            :key="item.id"
            type="button"
            role="tab"
            :aria-selected="tab === item.id"
            aria-controls="collective-tab-panel"
            :tabindex="tab === item.id ? 0 : -1"
            class="relative flex min-h-12 shrink-0 items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold whitespace-nowrap transition-colors duration-200 focus-visible:outline-offset-[-3px] motion-reduce:transition-none sm:flex-1 sm:px-4"
            :class="tab === item.id ? 'bg-white/6 text-white' : 'text-white/55 hover:bg-white/4 hover:text-white'"
            @click="selectTab(item.id)"
            @keydown="onTabKeydown($event, index)"
          >
            {{ item.name }}
          </button>
        </div>
      </div>
    </nav>
    <section id="collective-tab-panel" role="tabpanel" :aria-labelledby="`collective-tab-${tab}`" tabindex="0" class="container-x pt-8">
      <div v-if="tab === 'schedule'">
        <h2 class="h-display mb-8 text-4xl sm:text-5xl">Ближайшие выступления</h2>
        <EventPosters
          :events="collectiveEvents"
          empty-text="Новые выступления объединения появятся здесь. Загляните позже."
          @open="storyId = $event"
        />
      </div>
      <div v-else-if="tab === 'about'" class="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <div class="card p-6 sm:p-8">
          <h2 class="mb-4 text-2xl font-medium">Об объединении</h2>
          <p class="leading-relaxed text-soft">{{ collective.description }}</p>
        </div>
        <div class="card p-6 sm:p-8">
          <h2 class="mb-4 text-2xl font-medium">Участники</h2>
          <p v-if="!collective.members.length" class="text-muted">Участники пока не указаны</p>
          <ul v-else>
            <li
              v-for="(member, index) in collective.members"
              :key="index"
              class="flex min-h-14 items-center justify-between gap-4 border-b border-line py-1.5 last:border-0"
            >
              <span class="min-w-0 wrap-break-word">{{ member.name }}</span>
              <a
                v-if="member.instagram"
                :href="member.instagram"
                target="_blank"
                rel="noopener noreferrer"
                :aria-label="`Instagram участника ${member.name} (откроется в новой вкладке)`"
                class="flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-2 text-sm text-muted transition-colors hover:text-sand motion-reduce:transition-none"
              >
                <UiIcon name="instagram" :size="18" />
              </a>
            </li>
          </ul>
        </div>
      </div>
      <UiPhotoGallery v-else-if="tab === 'gallery'" :photos="collective.gallery" title="История объединения" />
      <div v-else-if="tab === 'contacts'" class="card p-6 sm:p-8">
        <h2 class="mb-4 text-2xl font-medium">Контакты</h2>
        <ul v-if="contacts.length" class="space-y-3 text-sm">
          <li v-for="contact in contacts" :key="contact.href">
            <a
              :href="contact.href"
              :target="contact.external ? '_blank' : undefined"
              :rel="contact.external ? 'noopener noreferrer' : undefined"
              class="flex w-fit items-center gap-3 break-all hover:text-sand"
              ><span class="btn-icon size-9 shrink-0"><UiIcon :name="contact.icon" :size="16" /></span>{{ contact.name }}</a
            >
          </li>
        </ul>
        <UiEmpty v-else icon="mail" title="Контакты пока не добавлены" text="Объединение ещё не указало способы связи." />
      </div>
    </section>
    <EventStories v-model="storyId" :events="collectiveEvents" />
  </div>
</template>
