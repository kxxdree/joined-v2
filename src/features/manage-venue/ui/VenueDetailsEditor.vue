<script setup lang="ts">
import { cities } from "@entities/city";
import { drinks, formats, type Venue } from "@entities/venue";
import { genres } from "@shared/config";
import { isMapPoint, parseYandexMapUrl, pointFromYandexMapUrl, type MapPoint } from "@shared/lib";
import { UiPills, UiSelect, UiYandexMap } from "@shared/ui";
import type { EditorSection } from "../model/content";
import EditorField from "./EditorField.vue";
import EditorDayHours from "./EditorDayHours.vue";

defineProps<{ section: EditorSection }>();
const emit = defineEmits<{ mapStatus: [status: "ready" | "loading" | "error"] }>();
const venue = defineModel<Venue>({ required: true });

const mapLink = ref(isMapPoint(venue.value) ? `https://yandex.ru/maps/?pt=${venue.value.lng},${venue.value.lat}&z=16` : "");
const mapLinkError = ref("");
const resolvingMapLink = ref(false);
const mapLinkHintId = useId();

watch(mapLink, async (value, _, onCleanup) => {
  mapLinkError.value = "";
  resolvingMapLink.value = false;
  if (!value.trim()) return;
  const url = parseYandexMapUrl(value);
  if (!url) {
    mapLinkError.value = "Вставьте ссылку на точку или заведение из Яндекс Карт.";
    return;
  }
  const controller = new AbortController();
  onCleanup(() => controller.abort());
  try {
    const localPoint = pointFromYandexMapUrl(url);
    resolvingMapLink.value = !localPoint;
    const point =
      localPoint ??
      (await $fetch<MapPoint>("/api/maps/resolve", {
        query: { url: url.href },
        signal: controller.signal,
      }));
    if (controller.signal.aborted) return;
    if (!isMapPoint(point)) throw new Error("Invalid map point");
    venue.value.lat = point.lat;
    venue.value.lng = point.lng;
  } catch {
    if (!controller.signal.aborted)
      mapLinkError.value =
        "Не удалось определить точку. Откройте Яндекс Карты, нажмите на нужное место и скопируйте ссылку через «Поделиться».";
  } finally {
    if (!controller.signal.aborted) resolvingMapLink.value = false;
  }
});

watch(
  [resolvingMapLink, mapLinkError],
  ([loading, error]) => {
    emit("mapStatus", loading ? "loading" : error ? "error" : "ready");
  },
  { immediate: true },
);

onBeforeUnmount(() => emit("mapStatus", "ready"));
</script>

<template>
  <div v-if="section === 'overview'" class="space-y-7">
    <EditorField label="Название заведения" required>
      <input v-model="venue.name" class="field" maxlength="120" placeholder="Например, Red Velvet" />
    </EditorField>

    <EditorField label="Адрес страницы">
      <div class="flex items-center gap-2">
        <input v-model="venue.slug" class="field min-w-0" placeholder="red-velvet" />
      </div>
    </EditorField>

    <EditorField label="Короткое описание" required>
      <textarea
        v-model="venue.short"
        rows="3"
        maxlength="400"
        class="field"
        placeholder="Джаз, авторские коктейли и вечера в хорошей компании."
      />
      <span class="mt-1 block text-right text-xs text-muted">{{ venue.short.length }} / 400</span>
    </EditorField>

    <EditorField label="Подробно о заведении" required>
      <textarea v-model="venue.description" rows="6" class="field" placeholder="Что делает ваше заведение особенным?" />
    </EditorField>

    <EditorField label="Формат" required>
      <UiSelect v-model="venue.format" :options="formats" :all-label="false" label="Формат заведения" />
    </EditorField>

    <fieldset class="min-w-0">
      <legend class="mb-3 text-sm font-medium">Музыкальные жанры <span class="text-accent-text">*</span></legend>

      <UiPills class="mx-0! flex-wrap! px-0!" v-model="venue.genres" :options="genres" multiple :all-label="false" />
    </fieldset>

    <fieldset class="min-w-0">
      <legend class="mb-3 text-sm font-medium">Бар и кухня <span class="text-accent-text">*</span></legend>

      <UiPills class="mx-0! flex-wrap! px-0!" v-model="venue.drinks" :options="drinks" multiple :all-label="false" />
    </fieldset>
  </div>

  <div v-else-if="section === 'location'" class="space-y-7">
    <div>
      <EditorField label="Город" required>
        <UiSelect v-model="venue.city" :options="cities" :all-label="false" label="Город заведения" />
      </EditorField>
    </div>

    <EditorField label="Адрес" required>
      <input v-model="venue.address" class="field" placeholder="Улица, дом, корпус" />
    </EditorField>

    <EditorField label="Как добраться">
      <textarea v-model="venue.directions" rows="3" class="field" />
    </EditorField>

    <div class="rounded-2xl bg-white/4 p-5">
      <h3 class="font-medium">Точка на карте</h3>

      <p class="mt-2 mb-5 text-sm text-muted">Скопируйте ссылку на точку или заведение в Яндекс Картах</p>

      <EditorField label="Ссылка на Яндекс Карты" required>
        <input
          v-model="mapLink"
          type="text"
          inputmode="url"
          maxlength="4096"
          class="field"
          placeholder="https://yandex.ru/maps/…"
          :aria-invalid="!!mapLinkError"
          :aria-describedby="mapLinkHintId"
        />
      </EditorField>

      <div v-if="isMapPoint(venue)" class="mt-5 h-52 overflow-hidden rounded-xl">
        <UiYandexMap :lat="venue.lat" :lng="venue.lng" :title="venue.name" />
      </div>
    </div>

    <EditorField label="Телефон" required>
      <input v-model="venue.phone" type="tel" class="field" placeholder="+7 (999) 123-45-67" />
    </EditorField>

    <div class="grid gap-6 sm:grid-cols-2">
      <EditorField label="Telegram">
        <input v-model="venue.telegram" class="field" placeholder="@redvelvet" />
      </EditorField>

      <EditorField label="Instagram">
        <input v-model="venue.instagram" class="field" placeholder="@redvelvet" />
      </EditorField>
    </div>
  </div>

  <div v-else-if="section === 'hours'" class="space-y-5">
    <p class="text-sm text-muted">Выберите время открытия и закрытия. Если закрытие раньше открытия, заведение работает после полуночи.</p>

    <EditorDayHours v-for="day in venue.hours" :key="day.day" v-model="day.time" :day="day.day" />
  </div>
</template>
