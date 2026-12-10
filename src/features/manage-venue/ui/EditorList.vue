<script setup lang="ts">
import { UiIcon } from '@shared/ui'

defineProps<{ label: string; placeholder: string }>()
const lines = defineModel<string[]>({ required: true })

const moveLine = (index: number, direction: number) => {
  const reordered = [...lines.value]
  const target = index + direction
  if (target < 0 || target >= reordered.length) return
  ;[reordered[index], reordered[target]] = [reordered[target]!, reordered[index]!]
  lines.value = reordered
}
</script>

<template>
  <div class="space-y-3">
    <p v-if="!lines.length" class="rounded-2xl bg-white/4 p-4 text-sm text-muted">Пока нет пунктов</p>

    <div v-else class="rounded-2xl bg-white/4 px-3 sm:px-4">
      <div v-for="(line, index) in lines" :key="index" class="flex flex-wrap items-start gap-2 border-b border-line py-3 last:border-b-0">
        <label class="grid min-w-0 basis-full sm:flex-1 sm:basis-0">
          <span class="sr-only">{{ label }} {{ index + 1 }}</span>
          <span aria-hidden="true" class="field invisible col-start-1 row-start-1 min-h-11 whitespace-pre-wrap wrap-anywhere">{{ (line || placeholder) + ' ' }}</span>
          <textarea
            v-model="lines[index]"
            rows="1"
            class="field col-start-1 row-start-1 min-h-11 resize-none! overflow-hidden whitespace-pre-wrap wrap-anywhere"
            :placeholder="placeholder"
          />
        </label>

        <div class="ml-auto flex shrink-0 items-center gap-1">
          <button
            type="button"
            class="btn-icon"
            :disabled="index === 0"
            :aria-label="`${label} ${index + 1}: переместить раньше`"
            @click="moveLine(index, -1)"
          >
            <UiIcon name="arrow-right" class="-rotate-90" :size="16" />
          </button>

          <button
            type="button"
            class="btn-icon"
            :disabled="index === lines.length - 1"
            :aria-label="`${label} ${index + 1}: переместить позже`"
            @click="moveLine(index, 1)"
          >
            <UiIcon name="arrow-right" class="rotate-90" :size="16" />
          </button>

          <button
            type="button"
            class="btn-icon"
            :aria-label="`Удалить: ${label} ${index + 1}`"
            @click="lines.splice(index, 1)"
          >
            <UiIcon name="trash" :size="16" class="text-accent-text" />
          </button>
        </div>
      </div>
    </div>

    <button type="button" class="btn-dark min-h-11 px-4 py-2.5 text-sm" @click="lines.push('')">
      <UiIcon name="plus" :size="16" />
      Добавить пункт
    </button>
  </div>
</template>
