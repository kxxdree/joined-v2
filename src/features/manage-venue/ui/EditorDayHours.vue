<script setup lang='ts'>
import { parseHours } from '../model/hours';
import EditorTimeSelect from './EditorTimeSelect.vue';

defineProps<{ day: string }>();
const model = defineModel<string>({ required: true });

const initial = parseHours(model.value);
const opening = ref(initial?.opening ?? '');
const closing = ref(initial?.closing ?? '');
const closed = ref(model.value.trim() === 'Закрыто');
const value = computed(() => (closed.value ? 'Закрыто' : `${opening.value}–${closing.value}`));

watch(value, (time) => {
  model.value = time;
});

watch(model, (time) => {
  if (time === value.value) return;
  const parsed = parseHours(time);
  closed.value = time.trim() === 'Закрыто';
  opening.value = parsed?.opening ?? '';
  closing.value = parsed?.closing ?? '';
});
</script>

<template>
  <fieldset class="min-w-0 border-b border-line py-3 last:border-b-0">
    <legend class="sr-only">{{ day }}: часы работы</legend>

    <div class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 sm:grid-cols-[2.5rem_minmax(0,1fr)_auto]">
      <span class="font-medium">{{ day }}</span>

      <div class="order-3 col-span-2 min-w-0 sm:order-0 sm:col-span-1">
        <div v-if="!closed" class="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
          <EditorTimeSelect v-model="opening" :label="`Открытие (${day})`" />
          <span class="text-muted" aria-hidden="true">—</span>
          <EditorTimeSelect v-model="closing" :label="`Закрытие (${day})`" />
        </div>
        <p v-else class="flex min-h-11 items-center text-sm text-muted">Закрыто для гостей</p>
      </div>

      <label class="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-muted">
        <span class="relative inline-flex h-6 w-10 shrink-0 items-center">
          <input v-model="closed" type="checkbox" class="peer absolute inset-0 z-10 size-full cursor-pointer opacity-0" :aria-label="`${day}: выходной`" />
          <span class="absolute inset-0 rounded-full bg-white/10 peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent-text" />
          <span class="pointer-events-none relative ml-1 size-4 rounded-full bg-white peer-checked:translate-x-4" />
        </span>
        Выходной
      </label>
    </div>
  </fieldset>
</template>
