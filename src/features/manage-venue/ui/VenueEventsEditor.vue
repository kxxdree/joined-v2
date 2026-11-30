<script setup lang="ts">
import type { EventItem } from "@entities/event";
import { genres } from "@shared/config";
import { todayISO } from "@shared/lib";
import { UiIcon, UiModal, UiPills } from "@shared/ui";
import EditorField from "./EditorField.vue";
import EditorMedia from "./EditorMedia.vue";
import EditorTimeSelect from "./EditorTimeSelect.vue";

const props = defineProps<{ venueSlug: string }>();
const events = defineModel<EventItem[]>({ required: true });

const expandedId = ref<string | null>(null);
const pendingDeleteId = ref<string | null>(null);
const deleteOpen = computed({
  get: () => pendingDeleteId.value !== null,
  set: (open) => {
    if (!open) pendingDeleteId.value = null;
  },
});

const createEvent = () => {
  const id = `custom-${crypto.randomUUID()}`;
  events.value.push({
    id,
    title: "",
    venue: props.venueSlug,
    artists: [],
    genres: [],
    date: todayISO(),
    time: "20:00",
    description: "",
    photo: "",
    posters: [],
    tickets: [{ id: "standard", name: "Входной билет", desc: "", price: 0, left: 100 }],
  });
  expandedId.value = id;
};

const deleteEvent = () => {
  events.value = events.value.filter((event) => event.id !== pendingDeleteId.value);
  pendingDeleteId.value = null;
};
</script>

<template>
  <div class="space-y-3">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <p class="text-sm text-muted">В афише: {{ events.length }}</p>
      <button type="button" class="btn-dark min-h-11 px-4 py-2.5 text-sm" @click="createEvent">
        <UiIcon name="plus" :size="16" />
        Добавить мероприятие
      </button>
    </div>

    <div v-if="!events.length" class="flex items-center gap-3 rounded-2xl bg-white/4 p-4 text-sm text-muted">
      <UiIcon name="music" :size="20" class="shrink-0" />
      Пока нет мероприятий
    </div>

    <article v-for="(event, eventIndex) in events" :key="event.id" class="overflow-hidden rounded-2xl bg-white/4">
      <div class="flex items-center gap-2 p-3 sm:px-4" :class="expandedId === event.id ? 'border-b border-line' : ''">
        <button
          type="button"
          class="flex min-h-11 min-w-0 flex-1 items-center gap-3 text-left"
          :aria-expanded="expandedId === event.id"
          :aria-controls="`event-editor-${event.id}`"
          @click="expandedId = expandedId === event.id ? null : event.id"
        >
          <span class="min-w-0 flex-1">
            <span class="block truncate text-sm font-medium">{{ event.title || "Новое мероприятие" }}</span>
            <span class="mt-1 block text-xs text-muted">{{ event.date || "Дата не выбрана" }} · {{ event.time }}</span>
          </span>
          <UiIcon name="chevron-down" :size="18" class="shrink-0 text-muted" :class="expandedId === event.id ? 'rotate-180' : ''" />
        </button>

        <button
          type="button"
          class="btn-icon text-accent-text!"
          :aria-label="`Удалить мероприятие ${event.title || eventIndex + 1}`"
          @click="pendingDeleteId = event.id"
        >
          <UiIcon name="trash" :size="18" />
        </button>
      </div>

      <div v-if="expandedId === event.id" :id="`event-editor-${event.id}`" class="space-y-4 p-3 sm:p-4">
        <EditorField label="Название мероприятия" required>
          <input v-model="event.title" class="field" placeholder="Например, Jazz Night" />
        </EditorField>

        <div class="grid gap-4 sm:grid-cols-2">
          <EditorField label="Дата" required>
            <input v-model="event.date" type="date" class="field min-w-0" />
          </EditorField>

          <div class="min-w-0">
            <p class="mb-2 text-sm font-medium" aria-hidden="true">
              Начало
              <span class="text-accent-text">*</span>
            </p>
            <EditorTimeSelect v-model="event.time" :label="`Начало мероприятия ${event.title || eventIndex + 1}, обязательное поле`" />
          </div>
        </div>

        <EditorField label="Описание" required>
          <textarea v-model="event.description" rows="3" class="field" placeholder="Программа вечера и что ждёт гостей" />
        </EditorField>

        <fieldset class="min-w-0">
          <legend class="mb-2 text-sm font-medium">
            Жанры
            <span class="text-accent-text">*</span>
          </legend>

          <UiPills
            class="mx-0! flex-wrap! px-0! [&_button]:min-h-11"
            v-model="event.genres"
            :options="genres"
            multiple
            :all-label="false"
          />
        </fieldset>

        <div>
          <h4 class="mb-3 text-sm font-medium">Афиши и фото</h4>

          <EditorMedia :model-value="event.posters ?? []" label="Афиши мероприятия" @update:model-value="event.posters = $event" />
        </div>
      </div>
    </article>

    <UiModal v-model="deleteOpen" title="Удалить мероприятие?">
      <p class="text-soft">Оно исчезнет из афиши после сохранения изменений</p>

      <div class="mt-6 flex flex-wrap gap-3">
        <button type="button" class="btn-dark px-5 py-3" @click="pendingDeleteId = null">Оставить</button>

        <button type="button" class="btn-primary px-5 py-3" @click="deleteEvent">Удалить мероприятие</button>
      </div>
    </UiModal>
  </div>
</template>
