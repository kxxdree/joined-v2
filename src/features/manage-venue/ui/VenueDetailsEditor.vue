<script setup lang="ts">
import { cities } from "@entities/city";
import { drinks, formats, type Venue } from "@entities/venue";
import { genres } from "@shared/config";
import { isMapPoint, parseYandexMapUrl, pointFromYandexMapUrl, type MapPoint } from "@shared/lib";
import { UiEditorField as EditorField, UiPills, UiSelect, UiYandexMap } from "@shared/ui";
import type { EditorSection } from "../model/content";
import EditorDayHours from "./EditorDayHours.vue";

defineProps<{ section: EditorSection }>();
const emit = defineEmits<{ mapStatus: [status: "ready" | "loading" | "error"] }>();
const venue = defineModel<Venue>({ required: true });

const mapLink = ref(isMapPoint(venue.value) ? `https://yandex.ru/maps/?pt=${venue.value.lng},${venue.value.lat}&z=16` : "");
const mapLinkError = ref("");
const resolvingMapLink = ref(false);
const mapLinkHintId = useId();
const shortLengthId = useId();

watch(mapLink, async (value, _, onCleanup) => {
  mapLinkError.value = "";
  resolvingMapLink.value = false;

  if (!value.trim()) return;
  const url = parseYandexMapUrl(value);

  if (!url) {
    mapLinkError.value = "Вставьте ссылку на точку или заведение из Яндекс Карт";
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
        "Не удалось определить точку. Откройте Яндекс Карты, нажмите на нужное место и скопируйте ссылку через «Поделиться»";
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
  <div v-if="section === 'overview'" class="space-y-6">
    <div class="space-y-4">
      <div class="grid gap-4 sm:grid-cols-2">
        <EditorField label="Название заведения" required>
          <input v-model="venue.name" class="field" maxlength="120" placeholder="Например, Red Velvet" aria-required="true" />
        </EditorField>

        <EditorField label="Адрес страницы">
          <input v-model="venue.slug" class="field" placeholder="red-velvet" />
        </EditorField>
      </div>

      <div>
        <EditorField label="Короткое описание" required>
          <textarea
            v-model="venue.short"
            rows="2"
            maxlength="400"
            class="field block"
            placeholder="Джаз, авторские коктейли и вечера в хорошей компании."
            aria-required="true"
            :aria-describedby="shortLengthId"
          />
        </EditorField>
        <p :id="shortLengthId" class="mt-1 text-right text-xs text-muted">{{ venue.short.length }} / 400</p>
      </div>

      <EditorField label="Подробно о заведении" required>
        <textarea v-model="venue.description" rows="4" class="field block" placeholder="Что делает ваше заведение особенным?" aria-required="true" />
      </EditorField>
    </div>

    <div class="space-y-4 border-t border-line pt-5">
      <EditorField label="Формат" required>
        <UiSelect v-model="venue.format" :options="formats" :all-label="false" label="Формат заведения" class="editor-select" neutral />
      </EditorField>

      <fieldset class="min-w-0 border-t border-line pt-4">
        <legend class="sr-only">Музыкальные жанры, обязательное поле</legend>
        <p class="mb-2 text-sm font-medium" aria-hidden="true">
          Музыкальные жанры
          <span class="text-accent-text">*</span>
        </p>
        <UiPills class="mx-0! flex-wrap! px-0! [&_button]:min-h-11" v-model="venue.genres" :options="genres" multiple :all-label="false" />
      </fieldset>

      <fieldset class="min-w-0 border-t border-line pt-4">
        <legend class="sr-only">Бар и кухня, обязательное поле</legend>
        <p class="mb-2 text-sm font-medium" aria-hidden="true">
          Бар и кухня
          <span class="text-accent-text">*</span>
        </p>
        <UiPills class="mx-0! flex-wrap! px-0! [&_button]:min-h-11" v-model="venue.drinks" :options="drinks" multiple :all-label="false" />
      </fieldset>
    </div>
  </div>

  <div v-else-if="section === 'location'" class="space-y-6">
    <div class="space-y-4">
      <div class="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <EditorField label="Город" required>
          <UiSelect v-model="venue.city" :options="cities" :all-label="false" label="Город заведения, обязательное поле" class="editor-select" neutral />
        </EditorField>

        <EditorField label="Адрес" required>
          <input v-model="venue.address" class="field" placeholder="Улица, дом, корпус" aria-required="true" />
        </EditorField>
      </div>

      <EditorField label="Как добраться">
        <textarea v-model="venue.directions" rows="2" class="field block" />
      </EditorField>
    </div>

    <div class="border-t border-line pt-5">
      <EditorField label="Ссылка на Яндекс Карты" required>
        <input
          v-model="mapLink"
          type="text"
          inputmode="url"
          maxlength="4096"
          class="field"
          placeholder="https://yandex.ru/maps/…"
          aria-required="true"
          :aria-invalid="!!mapLinkError"
          :aria-describedby="mapLinkError || resolvingMapLink ? mapLinkHintId : undefined"
        />
      </EditorField>

      <p
        v-if="mapLinkError || resolvingMapLink"
        :id="mapLinkHintId"
        class="mt-2 text-sm"
        :class="mapLinkError ? 'text-(--glass-error)' : 'glass-loading text-muted'"
        aria-live="polite"
      >
        {{ mapLinkError || "Определяем точку…" }}
      </p>

      <div v-if="isMapPoint(venue)" class="mt-3 h-44 overflow-hidden rounded-xl sm:h-48">
        <UiYandexMap :lat="venue.lat" :lng="venue.lng" :title="venue.name" />
      </div>
    </div>

    <div class="grid gap-4 border-t border-line pt-5 sm:grid-cols-3">
      <EditorField label="Телефон" required>
        <input v-model="venue.phone" type="tel" class="field" placeholder="+7 (999) 123-45-67" aria-required="true" />
      </EditorField>

      <EditorField label="Telegram">
        <input v-model="venue.telegram" class="field" placeholder="@redvelvet" />
      </EditorField>

      <EditorField label="Instagram">
        <input v-model="venue.instagram" class="field" placeholder="@redvelvet" />
      </EditorField>
    </div>
  </div>

  <div v-else-if="section === 'hours'" class="-my-1 sm:-my-3">
    <p class="ml-auto w-16 text-center text-xs text-muted sm:hidden">Выходной</p>
    <EditorDayHours v-for="day in venue.hours" :key="day.day" v-model="day.time" :day="day.day" />
  </div>
</template>
