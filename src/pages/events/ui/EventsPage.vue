<script setup lang="ts">
import { useCurrentCity } from "@entities/city";
import { byDateTime, type EventItem, useEventCatalog, isUpcoming, minPrice } from "@entities/event";
import { useVenueCatalog } from "@entities/venue";
import { CitySelect } from "@features/select-city";
import { type GenreId, genreName, genres } from "@shared/config";
import { addDays, dayNumber, formatPrice, formatWeekdayLong, isWeekend, monthShort, plural, todayISO } from "@shared/lib";
import { UiEmpty, UiIcon, UiModal, UiPills } from "@shared/ui";
import { EventStories } from "@widgets/event-stories";

const { getVenue } = useVenueCatalog();
const { events, getEvent } = useEventCatalog();
const route = useRoute();
const { cityId, city } = useCurrentCity();
// Общие события заведений: один список для афиши и просмотра фотографий.
const cityEvents = computed(() => events.value.filter((e) => isUpcoming(e) && getVenue(e.venue)?.city === cityId.value).sort(byDateTime));

const storyId = computed<string | null>({
  get: () => {
    const event = typeof route.query.event === "string" ? getEvent(route.query.event) : undefined;
    return event && isUpcoming(event) && getVenue(event.venue) ? event.id : null;
  },
  set: (id) => {
    navigateTo({ query: { ...route.query, event: id ?? undefined } }, { replace: true });
  },
});

// Прямая ссылка на выступление открывает его даже при другом сохранённом городе.
watch(
  storyId,
  (id) => {
    const venue = id ? getVenue(getEvent(id)!.venue) : undefined;
    if (venue) cityId.value = venue.city;
  },
  { immediate: true },
);

watch(cityId, (id) => {
  if (storyId.value && getVenue(getEvent(storyId.value)!.venue)?.city !== id) storyId.value = null;
});

const openEvent = (event: MouseEvent, id: string) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
  event.preventDefault();
  storyId.value = id;
};

const genre = ref<GenreId | "">((route.query.genre as GenreId) ?? "");
const searchQuery = ref("");

const periods = [
  { id: "today", name: "Сегодня" },
  { id: "tomorrow", name: "Завтра" },
  { id: "weekend", name: "Выходные" },
  { id: "week", name: "Неделя" },
  { id: "month", name: "Месяц" },
] as const;
type EventPeriodId = (typeof periods)[number]["id"];
const period = ref<EventPeriodId | "">("");
const filterSheetOpen = ref(false);
const activeFilter = ref<"date" | "genre">("genre");
const dateTrigger = ref<HTMLButtonElement>();
const genreTrigger = ref<HTMLButtonElement>();
const filterSheetContent = ref<HTMLElement>();
const selectedPeriodName = computed(() => periods.find((option) => option.id === period.value)?.name ?? "Любая дата");
const openFilterSheet = (filter: "date" | "genre") => {
  activeFilter.value = filter;
  filterSheetOpen.value = true;
};
const hasFilters = computed(() => !!(genre.value || period.value || searchQuery.value.trim()));
const resetFilters = () => {
  genre.value = "";
  period.value = "";
  searchQuery.value = "";
};

// В нижней панели удерживаем клавиатурный фокус и возвращаем его на кнопку фильтра.
const onFilterSheetKeydown = (event: KeyboardEvent) => {
  if (event.key !== "Tab") return;
  const dialog = filterSheetContent.value?.closest('[role="dialog"]');
  const buttons = dialog?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)");
  if (!buttons?.length) return;
  const first = buttons[0]!;
  const last = buttons[buttons.length - 1]!;
  if (event.shiftKey && (document.activeElement === first || !dialog?.contains(document.activeElement))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (document.activeElement === last || !dialog?.contains(document.activeElement))) {
    event.preventDefault();
    first.focus();
  }
};
watch(filterSheetOpen, async (open) => {
  if (!import.meta.client) return;
  if (open) {
    window.addEventListener("keydown", onFilterSheetKeydown);
    await nextTick();
    if (filterSheetOpen.value) filterSheetContent.value?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus();
  } else {
    window.removeEventListener("keydown", onFilterSheetKeydown);
    (activeFilter.value === "date" ? dateTrigger.value : genreTrigger.value)?.focus({ preventScroll: true });
  }
});
onBeforeUnmount(() => {
  if (import.meta.client) window.removeEventListener("keydown", onFilterSheetKeydown);
});

// Поиск по названию события или заведения.
const matchesSearchQuery = (e: EventItem, normalizedSearchQuery: string) =>
  [e.title, getVenue(e.venue)?.name ?? ""].some((s) => s.toLowerCase().includes(normalizedSearchQuery));

const isInSelectedPeriod = (date: string) => {
  const today = todayISO();
  switch (period.value) {
    case "today":
      return date === today;
    case "tomorrow":
      return date === addDays(today, 1);
    case "weekend":
      return date <= addDays(today, 7) && isWeekend(date);
    case "week":
      return date <= addDays(today, 7);
    case "month":
      return date <= addDays(today, 31);
    default:
      return true;
  }
};

const eventsByDate = computed(() => {
  const normalizedSearchQuery = searchQuery.value.trim().toLowerCase();
  const filteredEvents = cityEvents.value
    .filter((e) => !genre.value || e.genres.includes(genre.value))
    .filter((e) => isInSelectedPeriod(e.date))
    .filter((e) => !normalizedSearchQuery || matchesSearchQuery(e, normalizedSearchQuery));
  const eventsByDateMap = new Map<string, EventItem[]>();
  for (const e of filteredEvents) eventsByDateMap.set(e.date, [...(eventsByDateMap.get(e.date) ?? []), e]);
  return [...eventsByDateMap.entries()];
});
const eventCount = computed(() => eventsByDate.value.reduce((count, [, events]) => count + events.length, 0));

// Длинная афиша: дни подгружаются порциями, а длинный день свёрнут до первых событий
const DAYS_STEP = 7;
const PER_DAY = 5;
const daysShown = ref(DAYS_STEP);
const expandedDates = ref(new Set<string>());
const visibleEventDays = computed(() => eventsByDate.value.slice(0, daysShown.value));
const expandDate = (date: string) => (expandedDates.value = new Set(expandedDates.value).add(date));
watch([genre, period, cityId, searchQuery], () => {
  daysShown.value = DAYS_STEP;
  expandedDates.value = new Set();
});

useHead({ title: "Афиша - Joined" });
</script>

<template>
  <div>
    <!-- Поиск, быстрый выбор даты и жанры. -->
    <section class="container-x pt-10 pb-8 sm:pt-16 sm:pb-10">
      <div class="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <h1 class="h-display text-6xl sm:text-7xl">Афиша</h1>
      </div>

      <!-- Строка поиска, как на странице мест: стеклянная плашка, поле + город -->
      <div class="search-bar relative z-30 mt-6 flex flex-col gap-1 p-2 sm:flex-row">
        <label class="flex min-w-0 flex-1 items-center gap-3 px-3">
          <UiIcon name="search" class="shrink-0 text-white/60" :size="18" />
          <input
            v-model="searchQuery"
            type="search"
            placeholder="Название события или места"
            class="w-full bg-transparent py-2.5 text-sm placeholder:text-white/50"
            aria-label="Поиск по названию события или заведения"
          />
        </label>
        <CitySelect class="[&>button]:h-full [&>button]:w-full" />
      </div>

      <div class="event-filters search-bar mt-4 p-4 sm:p-5">
        <div class="hidden min-w-0 gap-2 sm:grid sm:grid-cols-[3.5rem_minmax(0,1fr)] sm:items-start sm:gap-4">
          <span id="event-date-label" class="filter-label sm:pt-4">Дата</span>
          <UiPills v-model="period" :options="periods" all-label="Любая дата" aria-labelledby="event-date-label" />
        </div>
        <div class="mt-4 hidden grid-cols-[3.5rem_minmax(0,1fr)] items-start gap-4 border-t border-line pt-4 sm:grid">
          <span id="event-genre-label" class="filter-label pt-4">Жанр</span>
          <UiPills v-model="genre" :options="genres" all-label="Все жанры" aria-labelledby="event-genre-label" />
        </div>
        <button
          ref="dateTrigger"
          type="button"
          class="pill min-h-11 w-full text-left sm:hidden"
          :class="{ 'pill-active': period }"
          aria-haspopup="dialog"
          :aria-expanded="filterSheetOpen && activeFilter === 'date'"
          @click="openFilterSheet('date')"
        >
          <UiIcon name="calendar" :size="17" class="shrink-0" />
          <span class="min-w-0 flex-1">Дата <span class="mx-1 opacity-60">·</span> {{ selectedPeriodName }}</span>
          <UiIcon name="chevron-down" :size="16" class="shrink-0 opacity-60" />
        </button>
        <button
          ref="genreTrigger"
          type="button"
          class="pill mt-2 min-h-11 w-full text-left sm:hidden"
          :class="{ 'pill-active': genre }"
          aria-haspopup="dialog"
          :aria-expanded="filterSheetOpen && activeFilter === 'genre'"
          @click="openFilterSheet('genre')"
        >
          <UiIcon name="filter" :size="17" class="shrink-0" />
          <span class="min-w-0 flex-1">Жанр <span class="mx-1 opacity-60">·</span> {{ genre ? genreName(genre) : "Все" }}</span>
          <UiIcon name="chevron-down" :size="16" class="shrink-0 opacity-60" />
        </button>
      </div>

      <UiModal v-model="filterSheetOpen" :title="activeFilter === 'date' ? 'Дата события' : 'Жанр музыки'">
        <div ref="filterSheetContent" class="event-filters">
          <UiPills
            v-if="activeFilter === 'date'"
            v-model="period"
            :options="periods"
            all-label="Любая дата"
            class="filter-sheet-options"
            aria-label="Дата события"
          />
          <UiPills v-else v-model="genre" :options="genres" all-label="Все жанры" class="filter-sheet-options" aria-label="Жанр музыки" />
          <button type="button" class="btn-primary mt-6 min-h-12 w-full" @click="filterSheetOpen = false">
            Показать {{ eventCount }} {{ plural(eventCount, ["событие", "события", "событий"]) }}
          </button>
        </div>
      </UiModal>
    </section>

    <section class="container-x">
      <!-- Афиша-постер: крупная дата слева, события дня справа -->
      <div v-if="eventsByDate.length" class="events-poster card p-5 sm:p-10">
        <div class="mb-6 flex items-start justify-between gap-4 text-xs tracking-widest uppercase sm:mb-8">
          <span class="text-soft">Афиша<br />{{ city.name }}</span>
        </div>

        <div
          v-for="[date, dayEvents] in visibleEventDays"
          :key="date"
          class="grid gap-4 border-t border-line py-5 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:gap-8"
        >
          <h2
            class="h-display text-[13vw] leading-[0.85] uppercase max-sm:whitespace-nowrap sm:text-8xl md:text-7xl lg:text-9xl"
            :class="isWeekend(date) ? 'text-sand' : ''"
          >
            {{ monthShort(date) }} {{ dayNumber(date) }}
          </h2>

          <div class="space-y-4 md:pt-2">
            <p class="text-xs tracking-widest uppercase" :class="isWeekend(date) ? 'text-accent-text' : 'text-muted'">
              {{ formatWeekdayLong(date) }}
            </p>
            <a
              v-for="eventItem in expandedDates.has(date) ? dayEvents : dayEvents.slice(0, PER_DAY)"
              :key="eventItem.id"
              :href="`/events?event=${encodeURIComponent(eventItem.id)}`"
              class="group flex items-baseline justify-between gap-4"
              @click="openEvent($event, eventItem.id)"
            >
              <div class="min-w-0">
                <p class="font-medium uppercase transition-colors group-hover:text-sand">{{ eventItem.title }}</p>
                <p class="mt-0.5 text-xs tracking-wider text-muted uppercase">
                  {{ getVenue(eventItem.venue)?.name }} · {{ eventItem.time }}
                </p>
              </div>
              <span class="shrink-0 text-sm tabular-nums">от {{ formatPrice(minPrice(eventItem)) }}</span>
            </a>
            <button
              v-if="!expandedDates.has(date) && dayEvents.length > PER_DAY"
              class="text-xs tracking-widest text-accent-text uppercase transition-colors hover:text-sand"
              @click="expandDate(date)"
            >
              Ещё {{ dayEvents.length - PER_DAY }} {{ plural(dayEvents.length - PER_DAY, ["событие", "события", "событий"]) }}
            </button>
          </div>
        </div>

        <div v-if="daysShown < eventsByDate.length" class="border-t border-line pt-6 text-center">
          <button type="button" class="btn-dark btn-load-more" @click="daysShown += DAYS_STEP">Показать ещё</button>
        </div>
      </div>
      <UiEmpty v-else icon="calendar" title="Событий не найдено" text="">
        <button type="button" class="btn-dark" @click="resetFilters">Сбросить фильтры</button>
      </UiEmpty>
    </section>

    <EventStories v-model="storyId" :events="cityEvents" />
  </div>
</template>

<style scoped>
.event-filters.search-bar:focus-within {
  box-shadow: none;
}

.filter-label {
  color: var(--color-muted);
  font-size: 0.625rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.event-filters :deep(.pill) {
  min-height: 2.75rem;
  white-space: nowrap;
}

.event-filters :deep(.pill-active) {
  background: var(--color-accent);
  color: white;
}

.event-filters :deep(.pill-active:hover) {
  background: var(--color-accent-hover);
}

.event-filters :deep(.pill:focus-visible) {
  outline-offset: -3px;
}

.event-filters :deep(.filter-sheet-options) {
  margin-inline: 0;
  flex-wrap: wrap;
  overflow: visible;
  padding-inline: 0;
}

@media (prefers-reduced-motion: reduce) {
  .event-filters :deep(.pill) {
    transition: none;
  }
}

.events-poster {
  --lg-tint: rgb(22 19 22 / 0.2);
  --lg-blur: 8px;
}
</style>
