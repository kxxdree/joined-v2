<script setup lang="ts">
import type { EventItem } from "@entities/event";
import { genres } from "@shared/config";
import { todayISO } from "@shared/lib";
import { UiEditorMedia as EditorMedia, UiEditorField as EditorField, UiIcon, UiModal, UiPills } from "@shared/ui";
import EditorTimeSelect from "./EditorTimeSelect.vue";

const props = defineProps<{ venueSlug: string }>();
const events = defineModel<EventItem[]>({ required: true });

const formatEventDate = (iso: string) => iso.replace(/^(\d{4})-(\d{2})-(\d{2})$/, "$3-$2-$1");

const expandedId = ref<string | null>(null);
const openedEvents = reactive(new Set<string>());
const eventEditorId = useId();
const addButton = ref<HTMLButtonElement>();
const pendingDeleteId = ref<string | null>(null);
const deleteOpen = computed({
  get: () => pendingDeleteId.value !== null,
  set: (open) => {
    if (!open) pendingDeleteId.value = null;
  },
});

const toggleEvent = (id: string) => {
  openedEvents.add(id);
  expandedId.value = expandedId.value === id ? null : id;
};

const createEvent = async () => {
  const id = `custom-${crypto.randomUUID()}`;
  events.value.unshift({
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
  toggleEvent(id);
  await nextTick();
  const titleField = document.getElementById(`${eventEditorId}-title-${id}`);
  titleField?.scrollIntoView({ behavior: "instant", block: "nearest" });
  titleField?.focus({ preventScroll: true });
};

const deleteEvent = async () => {
  const id = pendingDeleteId.value;
  if (!id) return;
  events.value = events.value.filter((event) => event.id !== id);
  openedEvents.delete(id);
  if (expandedId.value === id) expandedId.value = null;
  pendingDeleteId.value = null;
  await nextTick();
  addButton.value?.focus();
};
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <p class="text-sm text-muted">В афише: {{ events.length }}</p>
      <button ref="addButton" type="button" class="btn-dark btn-dark-solid min-h-11 max-w-full whitespace-normal" @click="createEvent">
        <UiIcon name="plus" :size="16" />
        Добавить мероприятие
      </button>
    </div>

    <div v-if="!events.length" class="flex items-center gap-3 rounded-2xl bg-white/4 p-4 text-sm text-muted">
      <UiIcon name="music" :size="20" class="shrink-0" />
      Пока нет мероприятий
    </div>

    <article v-for="(event, eventIndex) in events" :key="event.id" class="min-w-0 rounded-2xl border border-line bg-white/4">
      <div class="flex items-center gap-2 p-3 sm:px-4" :class="expandedId === event.id ? 'border-b border-line' : ''">
        <button
          type="button"
          class="flex min-h-11 min-w-0 flex-1 items-center gap-3 text-left"
          :aria-expanded="expandedId === event.id"
          :aria-controls="`${eventEditorId}-${event.id}`"
          @click="toggleEvent(event.id)"
        >
          <span class="min-w-0 flex-1">
            <span class="block truncate text-sm font-medium">{{ event.title || "Новое мероприятие" }}</span>
            <span class="mt-1 block text-xs text-muted">
              <time v-if="event.date" :datetime="event.date">{{ formatEventDate(event.date) }}</time>
              <template v-else>Дата не выбрана</template>
              · {{ event.time }}
            </span>
          </span>
          <UiIcon name="chevron-down" :size="18" class="shrink-0 text-muted" :class="expandedId === event.id ? 'rotate-180' : ''" />
        </button>

        <button
          type="button"
          class="btn-icon"
          :aria-label="`Удалить мероприятие ${event.title || eventIndex + 1}`"
          @click="pendingDeleteId = event.id"
        >
          <UiIcon name="trash" :size="18" class="text-accent-text" />
        </button>
      </div>

      <div v-show="expandedId === event.id" :id="`${eventEditorId}-${event.id}`">
        <div v-if="openedEvents.has(event.id)" class="space-y-4 p-3 sm:p-5">
          <EditorField label="Название мероприятия" required>
            <input :id="`${eventEditorId}-title-${event.id}`" v-model="event.title" class="field scroll-mt-28 scroll-mb-6" placeholder="Например, Jazz Night" aria-required="true" />
          </EditorField>

          <EditorField label="Описание" required>
            <textarea v-model="event.description" rows="3" class="field block" placeholder="Программа вечера и что ждёт гостей" aria-required="true" />
          </EditorField>

          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <EditorField label="Дата" required>
              <input v-model="event.date" type="date" class="field block min-w-0 max-w-full" aria-required="true" />
            </EditorField>

            <div class="min-w-0">
              <p class="mb-2 text-sm font-medium" aria-hidden="true">
                Начало
                <span class="text-accent-text">*</span>
              </p>
              <EditorTimeSelect v-model="event.time" :label="`Начало мероприятия ${event.title || eventIndex + 1}, обязательное поле`" />
            </div>
          </div>

          <fieldset class="min-w-0 border-t border-line pt-4">
            <legend class="sr-only">Жанры, обязательное поле</legend>
            <p class="mb-2 text-sm font-medium" aria-hidden="true">
              Жанры
              <span class="text-accent-text">*</span>
            </p>

            <UiPills
              class="mx-0! flex-wrap! px-0! [&_button]:min-h-11"
              v-model="event.genres"
              :options="genres"
              multiple
              :all-label="false"
            />
          </fieldset>

          <div class="border-t border-line pt-4">
            <h4 class="mb-3 text-sm font-medium">Афиши и фото</h4>

            <EditorMedia :model-value="event.posters ?? []" label="Афиши мероприятия" gallery @update:model-value="event.posters = $event" />
          </div>
        </div>
      </div>
    </article>

    <UiModal v-model="deleteOpen" title="Удалить мероприятие?" panel-class="glass-neutral">
      <p class="text-soft">Оно исчезнет из афиши после сохранения изменений</p>

      <div class="mt-6 flex flex-wrap justify-end gap-3">
        <button type="button" class="btn-dark px-5 py-3" @click="pendingDeleteId = null">Оставить</button>

        <button type="button" class="btn-dark border border-white/20 bg-white/15 px-5 py-3 enabled:hover:bg-white/20" @click="deleteEvent">Удалить мероприятие</button>
      </div>
    </UiModal>
  </div>
</template>
