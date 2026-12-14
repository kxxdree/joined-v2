<script setup lang="ts">
import { useCurrentCity } from "@entities/city";
import { byDateTime, isUpcoming, useEventCatalog, type EventItem } from "@entities/event";
import { useVenueCatalog } from "@entities/venue";
import { CitySelect } from "@features/select-city";
import { genreName, genres, type GenreId } from "@shared/config";
import { dayNumber, formatWeekdayLong, isWeekend, monthShort, plural } from "@shared/lib";
import { UiEmpty, UiIcon, UiModal, UiPills } from "@shared/ui";
import { EventStories } from "@widgets/event-stories";
import { eventPeriods, matchesEventPeriod, type EventPeriod } from "../model/period";

const { getVenue } = useVenueCatalog();
const { events, getEvent } = useEventCatalog();
const route = useRoute();
const { cityId, city } = useCurrentCity();
const cityEvents = computed(() => events.value
  .filter((event) => isUpcoming(event) && getVenue(event.venue)?.city === cityId.value)
  .sort(byDateTime),
);

const linkedEvent = computed(() => {
  const queryId = route.query.event;
  if (typeof queryId !== "string") return;
  const event = getEvent(queryId);
  if (!event || !isUpcoming(event)) return;
  const venue = getVenue(event.venue);
  if (venue) return { event, venue };
});

const storyId = computed<string | null>({
  get: () => linkedEvent.value?.event.id ?? null,
  set: (id) => {
    navigateTo({ query: { ...route.query, event: id ?? undefined } }, { replace: true });
  },
});

// Прямая ссылка открывает выступление даже при другом сохранённом городе.
watch(
  storyId,
  () => {
    const venue = linkedEvent.value?.venue;
    if (venue) cityId.value = venue.city;
  },
  { immediate: true },
);

watch(cityId, (city) => {
  if (linkedEvent.value && linkedEvent.value.venue.city !== city) storyId.value = null;
});

const openEvent = (event: MouseEvent, id: string) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
  event.preventDefault();
  storyId.value = id;
};

const genre = ref<GenreId | "">((route.query.genre as GenreId) ?? "");
const searchQuery = ref("");

const period = ref<EventPeriod>("");
const filterSheetOpen = ref(false);
const activeFilter = ref<"date" | "genre">("genre");
const filterSheetContent = ref<HTMLElement>();
const selectedPeriodName = computed(() => eventPeriods.find((option) => option.id === period.value)?.name ?? "Любая дата");

const openFilterSheet = (filter: "date" | "genre") => {
  activeFilter.value = filter;
  filterSheetOpen.value = true;
};

const resetFilters = () => {
  genre.value = "";
  period.value = "";
  searchQuery.value = "";
};

watch(filterSheetOpen, async (open) => {
  if (!open || !import.meta.client) return;
  await nextTick();
  if (filterSheetOpen.value) filterSheetContent.value?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus();
});

const matchesSearchQuery = (event: EventItem, normalizedQuery: string) =>
  [event.title, getVenue(event.venue)?.name ?? ""].some((text) => text.toLowerCase().includes(normalizedQuery));

const eventsByDate = computed(() => {
  const normalizedSearchQuery = searchQuery.value.trim().toLowerCase();
  const filteredEvents = cityEvents.value
    .filter((e) => !genre.value || e.genres.includes(genre.value))
    .filter((event) => matchesEventPeriod(event.date, period.value))
    .filter((e) => !normalizedSearchQuery || matchesSearchQuery(e, normalizedSearchQuery));
  const eventsByDateMap = new Map<string, EventItem[]>();
  for (const event of filteredEvents) {
    const eventsOnDate = eventsByDateMap.get(event.date);
    if (eventsOnDate) eventsOnDate.push(event);
    else eventsByDateMap.set(event.date, [event]);
  }
  return [...eventsByDateMap.entries()];
});
const eventCount = computed(() => eventsByDate.value.reduce((count, [, events]) => count + events.length, 0));

const DAYS_PER_PAGE = 7;
const INITIAL_EVENTS_PER_DAY = 5;
const daysShown = ref(DAYS_PER_PAGE);
const expandedDates = ref(new Set<string>());
const visibleEventDays = computed(() => eventsByDate.value.slice(0, daysShown.value));
const expandDate = (date: string) => (expandedDates.value = new Set(expandedDates.value).add(date));
watch([genre, period, cityId, searchQuery], () => {
  daysShown.value = DAYS_PER_PAGE;
  expandedDates.value = new Set();
});

useHead({ title: "Афиша - Joined" });
</script>

<template>
  <div>
    <section class="container-x pt-10 pb-8 sm:pt-16 sm:pb-10">
      <div class="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <h1 class="h-display text-6xl sm:text-7xl">Афиша</h1>
      </div>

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

      <div class="filter-pills glass glass-subtle mt-4 rounded-xl p-4 sm:p-5">
        <div class="hidden min-w-0 gap-2 sm:grid sm:grid-cols-[3.5rem_minmax(0,1fr)] sm:items-start sm:gap-4">
          <span id="event-date-label" class="filter-pills-label sm:pt-4">Дата</span>
          <UiPills v-model="period" :options="eventPeriods" all-label="Любая дата" aria-labelledby="event-date-label" />
        </div>
        <div class="mt-4 hidden grid-cols-[3.5rem_minmax(0,1fr)] items-start gap-4 border-t border-line pt-4 sm:grid">
          <span id="event-genre-label" class="filter-pills-label pt-4">Жанр</span>
          <UiPills v-model="genre" :options="genres" all-label="Все жанры" aria-labelledby="event-genre-label" />
        </div>
        <button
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
        <div ref="filterSheetContent" class="filter-pills">
          <UiPills
            v-if="activeFilter === 'date'"
            v-model="period"
            :options="eventPeriods"
            all-label="Любая дата"
            class="filter-pills-sheet"
            aria-label="Дата события"
          />
          <UiPills v-else v-model="genre" :options="genres" all-label="Все жанры" class="filter-pills-sheet" aria-label="Жанр музыки" />
          <button type="button" class="btn-primary mt-6 min-h-12 w-full" @click="filterSheetOpen = false">
            Показать {{ eventCount }} {{ plural(eventCount, ["событие", "события", "событий"]) }}
          </button>
        </div>
      </UiModal>
    </section>

    <section class="container-x">
      <div v-if="eventsByDate.length" class="card glass-subtle p-5 sm:p-10">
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
              v-for="eventItem in expandedDates.has(date) ? dayEvents : dayEvents.slice(0, INITIAL_EVENTS_PER_DAY)"
              :key="eventItem.id"
              :href="`/events?event=${encodeURIComponent(eventItem.id)}`"
              class="group block"
              @click="openEvent($event, eventItem.id)"
            >
              <p class="font-medium wrap-break-word uppercase transition-colors group-hover:text-sand">{{ eventItem.title }}</p>
              <p class="mt-0.5 text-xs tracking-wider text-muted uppercase">
                {{ getVenue(eventItem.venue)?.name }} · {{ eventItem.time }}
              </p>
            </a>
            <button
              v-if="!expandedDates.has(date) && dayEvents.length > INITIAL_EVENTS_PER_DAY"
              class="text-xs tracking-widest text-accent-text uppercase transition-colors hover:text-sand"
              @click="expandDate(date)"
            >
              Ещё {{ dayEvents.length - INITIAL_EVENTS_PER_DAY }} {{ plural(dayEvents.length - INITIAL_EVENTS_PER_DAY, ["событие", "события", "событий"]) }}
            </button>
          </div>
        </div>

        <div v-if="daysShown < eventsByDate.length" class="border-t border-line pt-6 text-center">
          <button type="button" class="btn-dark btn-load-more" @click="daysShown += DAYS_PER_PAGE">Показать ещё</button>
        </div>
      </div>
      <UiEmpty v-else icon="calendar" title="Событий не найдено" text="">
        <button type="button" class="btn-dark" @click="resetFilters">Сбросить фильтры</button>
      </UiEmpty>
    </section>

    <EventStories v-model="storyId" :events="cityEvents" />
  </div>
</template>
