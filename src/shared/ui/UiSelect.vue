<script setup lang="ts" generic="T extends string">
import { isPhone } from '@shared/lib'
import UiIcon from './UiIcon.vue'
import UiModal from './UiModal.vue'

/**
 * Стеклянный выпадающий список вместо нативного select. Пустая строка = allLabel; allLabel false - без пункта «Все»;
 * inline - без «пилюли», для строки поиска; на телефоне выбор открывается нижней модалкой (sheet: false - всегда выпадашка,
 * modal - всегда модалка, и на десктопе)
 */
const props = withDefaults(
  defineProps<{ options: readonly { id: T; name: string }[]; allLabel?: string | false; icon?: string; label?: string; inline?: boolean; sheet?: boolean; modal?: boolean; neutral?: boolean }>(),
  { allLabel: 'Все', icon: undefined, label: undefined, sheet: true },
)
const model = defineModel<T | ''>({ required: true })

const open = ref(false)
const isSheet = ref(false)
const root = ref<HTMLElement>()
const trigger = ref<HTMLButtonElement>()
const listbox = ref<HTMLElement>()
const iconColor = computed(() => props.neutral ? 'text-white' : 'text-accent-text')
const selectedOptionLabel = computed(() => props.options.find(o => o.id === model.value)?.name ?? (props.allLabel || ''))
const items = computed(() => (props.allLabel === false ? props.options : [{ id: '' as T | '', name: props.allLabel }, ...props.options]))

const toggle = () => {
  isSheet.value = props.modal || (props.sheet && isPhone())
  open.value = !open.value
}

const selectOption = (id: T | '') => {
  model.value = id
  closeDropdown()
}
const closeDropdown = () => {
  if (!open.value) return
  open.value = false
  if (!isSheet.value) trigger.value?.focus()
}
const onOptionsKeydown = async (event: KeyboardEvent) => {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
  event.preventDefault()
  if (!open.value) toggle()
  if (isSheet.value) return
  await nextTick()
  const options = Array.from(listbox.value?.querySelectorAll<HTMLButtonElement>('[role="option"]') ?? [])
  const current = options.findIndex(option => option === document.activeElement)
  const selected = options.findIndex(option => option.getAttribute('aria-selected') === 'true')
  if (event.key === 'Home') options[0]?.focus()
  else if (event.key === 'End') options.at(-1)?.focus()
  else if (current === -1) (options[selected] ?? options[0])?.focus()
  else options[current + (event.key === 'ArrowDown' ? 1 : -1)]?.focus()
}

// модалка телепортирована в body - клики в ней не должны закрывать её как «клик снаружи»
const onDocumentClick = (e: MouseEvent) => {
  if (!isSheet.value && root.value && !root.value.contains(e.target as Node)) open.value = false
}
onMounted(() => document.addEventListener('click', onDocumentClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocumentClick))
</script>

<template>
  <div ref="root" class="relative" @keydown.esc="closeDropdown" @keydown="onOptionsKeydown">
    <button ref="trigger" type="button" class="w-full justify-between" :class="inline ? 'flex h-full items-center gap-2 px-3 text-sm transition-colors hover:text-sand' : 'pill'" :aria-expanded="open" aria-haspopup="listbox" :aria-label="label" @click="toggle">
      <span class="flex min-w-0 items-center gap-2">
        <UiIcon v-if="icon" :name="icon" :size="16" class="shrink-0" :class="iconColor" />
        <span class="truncate">{{ selectedOptionLabel }}</span>
      </span>
      <UiIcon name="chevron-down" :size="16" class="shrink-0 text-muted transition-transform duration-300" :class="{ 'rotate-180': open }" />
    </button>
    <Transition
      enter-active-class="transition duration-300 ease-[var(--ease-liquid)]"
      enter-from-class="opacity-0 -translate-y-2 scale-95"
      leave-active-class="transition duration-150"
      leave-to-class="opacity-0 scale-95"
    >
      <div
        v-if="open && !isSheet"
        ref="listbox"
        role="listbox"
        :aria-label="label"
        class="absolute top-full z-40 mt-2 origin-top rounded-xl p-1 shadow-[0_16px_40px_-12px_rgb(0_0_0/0.8)]"
        :class="[
          neutral ? 'border border-line bg-neutral-900' : 'bg-[#241b1a]',
          inline ? 'left-0 w-64 max-w-[calc(100vw-2rem)]' : 'right-0 left-0 sm:left-auto sm:w-64',
        ]"
      >
        <button
          v-for="o in items"
          :key="o.id"
          type="button"
          role="option"
          :aria-selected="o.id === model"
          class="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm hover:bg-white/10"
          @click="selectOption(o.id)"
        >
          {{ o.name }}
          <UiIcon v-if="o.id === model" name="check" :size="16" :class="iconColor" />
        </button>
      </div>
    </Transition>

    <!-- Телефон (или modal): выбор в модалке, пункты крупнее; modal (hero на главной) - лёгкое стекло (glass) -->
    <UiModal
      v-if="sheet || modal"
      :model-value="open && isSheet"
      :title="label"
      :glass="modal"
      :panel-class="neutral ? 'glass-neutral' : modal ? '' : '[--lg-tint:rgb(26_21_22/0.92)]'"
      @update:model-value="open = $event"
    >
      <div role="listbox" class="-mx-2">
        <button
          v-for="o in items"
          :key="o.id"
          type="button"
          role="option"
          :aria-selected="o.id === model"
          class="flex w-full items-center justify-between rounded-lg px-3 py-3.5 text-left text-base hover:bg-white/10"
          @click="selectOption(o.id)"
        >
          {{ o.name }}
          <UiIcon v-if="o.id === model" name="check" :size="18" :class="iconColor" />
        </button>
      </div>
    </UiModal>
  </div>
</template>
