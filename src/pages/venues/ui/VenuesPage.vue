<script setup lang="ts">
import { useCurrentCity } from "@entities/city";
import { VenueCard, useVenueCatalog } from "@entities/venue";
import { FavoriteButton } from "@features/favorites";
import { applyVenueFilters, emptyFilters } from "@features/filter-venues";
import { CitySelect } from "@features/select-city";
import { type GenreId, genres } from "@shared/config";
import { plural } from "@shared/lib";
import { UiEmpty, UiFilterOptions, UiIcon, UiSelect } from "@shared/ui";

const { venues } = useVenueCatalog();
const route = useRoute();
const { cityId } = useCurrentCity();

const pageSize = 24;
const querySearch = computed(() => String(route.query.q ?? ""));
const queryGenre = computed(() => genres.find(({ id }) => id === route.query.genre)?.id);
const filterContext = useState("venues-query", () => ({
  city: cityId.value,
  q: querySearch.value,
  genre: queryGenre.value ?? null,
}));
const searchQuery = useState("venues-search-query", () => querySearch.value);
const selectedGenres = useState<GenreId[]>("venues-selected-genres", () => queryGenre.value ? [queryGenre.value] : []);
const visibleCount = useState("venues-visible-count", () => pageSize);
const sort = useState<"popular" | "name" | "">("venues-sort", () => "popular");
const sortOptions = [
  { id: "popular" as const, name: "Сначала популярные" },
  { id: "name" as const, name: "По названию" },
];

const filteredVenues = computed(() => {
  const matchingVenues = applyVenueFilters(
    venues.value.filter((venue) => venue.city === cityId.value),
    { ...emptyFilters(), q: searchQuery.value, genres: selectedGenres.value },
  );
  return sort.value === "name"
    ? matchingVenues.sort((a, b) => a.name.localeCompare(b.name, "ru") || a.slug.localeCompare(b.slug))
    : matchingVenues;
});
const visibleVenues = computed(() => filteredVenues.value.slice(0, visibleCount.value));
const hasMore = computed(() => visibleVenues.value.length < filteredVenues.value.length);

watch([searchQuery, selectedGenres, sort], () => { visibleCount.value = pageSize; }, { flush: "sync" });

// Состояние переживает переход в карточку. Новые параметры URL обновляют поиск и жанры.
watch(
  [() => route.path, cityId, querySearch, queryGenre],
  ([path, city, q, queryGenreId]) => {
    if (path !== "/venues") return;
    const genre = queryGenreId ?? null;
    const previous = filterContext.value;
    if (q !== previous.q || genre !== previous.genre) {
      searchQuery.value = q;
      selectedGenres.value = genre ? [genre] : [];
    }
    if (city !== previous.city) visibleCount.value = pageSize;
    filterContext.value = { city, q, genre };
  },
  { immediate: true },
);

const showMore = () => { visibleCount.value = Math.min(visibleCount.value + pageSize, filteredVenues.value.length); };
const reset = () => {
  searchQuery.value = "";
  selectedGenres.value = [];
};

useHead({ title: "Места - Joined" });
</script>

<template>
  <div>
    <section class="container-x pt-10 pb-8 sm:pt-16 sm:pb-10">
      <h1 class="h-display text-6xl sm:text-7xl">Места</h1>

      <div class="search-bar relative z-30 mt-6 flex flex-col gap-1 p-2 sm:flex-row">
        <label class="flex min-w-0 flex-1 items-center gap-3 px-3">
          <UiIcon name="search" class="shrink-0 text-white/60" :size="18" />
          <input
            v-model="searchQuery"
            type="search"
            placeholder="Название заведения"
            class="w-full bg-transparent py-2.5 text-sm placeholder:text-white/50"
            aria-label="Поиск по заведениям"
          />
        </label>
        <CitySelect class="[&>button]:h-full [&>button]:w-full" />
      </div>

      <UiFilterOptions
        v-model="selectedGenres"
        :options="genres"
        multiple
        label="Жанр"
        title="Жанр музыки"
        all-label="Все жанры"
        :action-label="`Показать ${filteredVenues.length} ${plural(filteredVenues.length, ['место', 'места', 'мест'])}`"
      />
    </section>

    <!-- Результаты: сетка карточек -->
    <section class="container-x">
      <template v-if="filteredVenues.length">
        <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p class="text-sm text-muted">Найдено {{ filteredVenues.length }} {{ plural(filteredVenues.length, ["место", "места", "мест"]) }}</p>
          <UiSelect v-model="sort" :options="sortOptions" :all-label="false" label="Сортировка заведений" class="venues-sort w-full sm:w-60" />
        </div>
        <div id="venues-results" class="grid gap-4 sm:grid-cols-2 lg:gap-5 xl:grid-cols-3">
          <VenueCard v-for="venue in visibleVenues" :key="venue.slug" :venue="venue" variant="catalog">
            <template #actions><FavoriteButton kind="venues" :id="venue.slug" /></template>
          </VenueCard>
        </div>
        <div class="mt-10 flex flex-col items-center gap-4 sm:mt-14">
          <p class="text-sm text-muted tabular-nums" role="status">Показано {{ visibleVenues.length }} из {{ filteredVenues.length }}</p>
          <button v-if="hasMore" type="button" class="btn-dark btn-load-more" aria-controls="venues-results" @click="showMore">
            Показать ещё
          </button>
        </div>
      </template>
      <UiEmpty v-else icon="glass" title="Ничего не нашлось">
        <button v-if="searchQuery || selectedGenres.length" type="button" class="btn-dark" @click="reset">Сбросить</button>
      </UiEmpty>
    </section>
  </div>
</template>

<style scoped>
.venues-sort :deep(> button) {
  height: 2.5rem;
  font-size: 0.875rem;
  line-height: 1.25rem;
  font-weight: 500;
  background: #4a4a4a;
}

.venues-sort :deep(> button:hover) {
  background: #555;
}
</style>
