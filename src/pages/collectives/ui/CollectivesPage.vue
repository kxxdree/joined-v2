<script setup lang="ts">
import { useCurrentCity } from "@entities/city";
import { CollectiveCard, useCollectiveCatalog } from "@entities/collective";
import { CitySelect } from "@features/select-city";
import { genres, type GenreId } from "@shared/config";
import { plural } from "@shared/lib";
import { UiEmpty, UiFilterOptions, UiIcon } from "@shared/ui";

const route = useRoute();
const { cityId } = useCurrentCity();
const { collectives } = useCollectiveCatalog();
const search = useState("collectives-search", () => "");
const selectedGenres = useState<GenreId[]>("collectives-genres", () => []);
watch(
  () => [route.query.q, route.query.genre],
  () => {
    if (route.path !== "/collectives") return;
    if (typeof route.query.q === "string") search.value = route.query.q;
    if (typeof route.query.genre === "string")
      selectedGenres.value = genres.filter((genre) => genre.id === route.query.genre).map((genre) => genre.id);
  },
  { immediate: true },
);
const filteredCollectives = computed(() =>
  collectives.value.filter(
    (collective) =>
      collective.city === cityId.value &&
      `${collective.name} ${collective.short} ${collective.members.map((member) => member.name).join(" ")}`
        .toLocaleLowerCase("ru")
        .includes(search.value.trim().toLocaleLowerCase("ru")) &&
      (!selectedGenres.value.length || collective.genres.some((genre) => selectedGenres.value.includes(genre))),
  ),
);
const reset = () => {
  search.value = "";
  selectedGenres.value = [];
};
useHead({
  title: "Объединения - Joined",
  meta: [{ name: "description", content: "DJ-объединения, музыкальные коллективы и афиша их выступлений в барах и на сценах." }],
});
</script>

<template>
  <div>
    <section class="container-x pt-10 pb-8 sm:pt-16 sm:pb-10">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <h1 class="h-display text-[clamp(1.75rem,9vw,3rem)] sm:text-6xl md:text-7xl">Объединения</h1>
        <NuxtLink to="/collectives/connect" class="btn-dark btn-dark-solid min-h-11">
          <UiIcon name="plus" :size="16" /> Добавить объединение
        </NuxtLink>
      </div>
      <div class="search-bar relative z-30 mt-6 flex flex-col gap-1 p-2 sm:flex-row">
        <label class="flex flex-1 items-center gap-3 px-3">
          <UiIcon name="search" class="shrink-0 text-white/60" :size="18" />
          <input
            v-model="search"
            type="search"
            placeholder="Название объединения"
            class="min-w-0 w-full bg-transparent py-2.5 text-sm placeholder:text-white/50"
            aria-label="Поиск объединений"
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
        :action-label="`Показать ${filteredCollectives.length} ${plural(filteredCollectives.length, ['объединение', 'объединения', 'объединений'])}`"
      />
    </section>
    <section class="container-x" aria-label="Список объединений">
      <p class="mb-6 text-sm text-muted" role="status">
        Найдено {{ filteredCollectives.length }} {{ plural(filteredCollectives.length, ["объединение", "объединения", "объединений"]) }}
      </p>
      <div v-if="filteredCollectives.length" class="grid gap-4 sm:grid-cols-2 lg:gap-5 xl:grid-cols-3">
        <CollectiveCard v-for="collective in filteredCollectives" :key="collective.slug" :collective="collective" />
      </div>
      <UiEmpty v-else icon="search" title="Объединений не найдено" text="Попробуйте другие жанры, название или город.">
        <button v-if="search || selectedGenres.length" type="button" class="btn-dark" @click="reset">Сбросить фильтры</button>
      </UiEmpty>
    </section>
  </div>
</template>
