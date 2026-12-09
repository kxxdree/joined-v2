<script setup lang="ts" generic="T extends string">
import UiIcon from './UiIcon.vue'
import UiModal from './UiModal.vue'
import UiPills from './UiPills.vue'

const props = withDefaults(defineProps<{
  label: string
  title: string
  options: readonly { id: T; name: string }[]
  multiple?: boolean
  allLabel?: string
  actionLabel?: string
}>(), { multiple: false, allLabel: 'Все', actionLabel: 'Показать' })
const model = defineModel<T | '' | T[]>({ required: true })
const labelId = useId()
const open = ref(false)
const content = ref<HTMLElement>()
const selectedOptions = computed(() => props.options.filter(option =>
  Array.isArray(model.value) ? model.value.includes(option.id) : model.value === option.id,
))
const summary = computed(() => {
  const selected = selectedOptions.value
  if (!selected.length) return 'Все'
  return selected.length === 1 ? selected[0]!.name : `${selected[0]!.name} +${selected.length - 1}`
})

watch(open, async (isOpen) => {
  if (!isOpen || !import.meta.client) return
  await nextTick()
  if (open.value) content.value?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus()
})
</script>

<template>
  <div class="filter-options glass mt-4 rounded-xl p-4 sm:p-5">
    <div class="hidden min-w-0 items-start gap-4 sm:grid sm:grid-cols-[3.5rem_minmax(0,1fr)]">
      <span :id="labelId" class="filter-label pt-4">{{ label }}</span>
      <UiPills v-model="model" :options="options" :multiple="multiple" :all-label="allLabel" :aria-labelledby="labelId" />
    </div>
    <button
      type="button"
      class="pill min-h-11 w-full text-left sm:hidden"
      :class="{ 'pill-active': selectedOptions.length }"
      aria-haspopup="dialog"
      :aria-expanded="open"
      @click="open = true"
    >
      <UiIcon name="filter" :size="17" class="shrink-0" />
      <span class="min-w-0 flex-1 truncate">{{ label }} <span class="mx-1 opacity-60">·</span> {{ summary }}</span>
      <UiIcon name="chevron-down" :size="16" class="shrink-0 opacity-60" />
    </button>
    <UiModal v-model="open" :title="title">
      <div ref="content" class="filter-options">
        <UiPills v-model="model" :options="options" :multiple="multiple" :all-label="allLabel" class="sheet-options" :aria-label="label" />
        <button type="button" class="btn-primary mt-6 min-h-12 w-full" @click="open = false">{{ actionLabel }}</button>
      </div>
    </UiModal>
  </div>
</template>

<style scoped>
.filter-options.glass {
  --lg-tint: rgb(22 19 22 / 0.2);
  --lg-blur: 8px;
}
.filter-label {
  color: var(--color-muted);
  font-size: 0.625rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}
.filter-options :deep(.pill) {
  min-height: 2.75rem;
  white-space: nowrap;
}
.filter-options :deep(.pill-active) {
  background: var(--color-soft);
  color: var(--color-ink);
}
.filter-options :deep(.pill-active:hover) {
  background: white;
}
.filter-options :deep(.pill:focus-visible) {
  outline-offset: -3px;
}
.filter-options :deep(.sheet-options) {
  margin-inline: 0;
  flex-wrap: wrap;
  overflow: visible;
  padding-inline: 0;
}
@media (prefers-reduced-motion: reduce) {
  .filter-options :deep(.pill) {
    transition: none;
  }
}
</style>
