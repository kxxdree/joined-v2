<script setup lang="ts" generic="T extends string">
/** Пустая строка или пустой массив обозначает выбор всех вариантов. */
const props = withDefaults(
  defineProps<{ options: readonly { id: T; name: string }[]; allLabel?: string | false; multiple?: boolean }>(),
  { allLabel: 'Все', multiple: false },
)
const model = defineModel<T | '' | T[]>({ required: true })

const isActive = (id: T | '') => {
  if (props.multiple) {
    const selectedIds = (model.value as T[]) ?? []
    return id === '' ? selectedIds.length === 0 : selectedIds.includes(id as T)
  }
  return model.value === id
}

const select = (id: T | '') => {
  if (!props.multiple) return (model.value = id)
  const selectedIds = (model.value as T[]) ?? []
  if (id === '') return (model.value = [])
  model.value = selectedIds.includes(id as T) ? selectedIds.filter(x => x !== id) : [...selectedIds, id as T]
}
</script>

<template>
  <div class="scroll-x -mx-4 px-4 sm:mx-0 sm:flex-wrap sm:px-0" role="group">
    <button v-if="allLabel !== false" type="button" class="pill" :class="{ 'pill-active': isActive('') }" :aria-pressed="isActive('')" @click="select('')">
      {{ allLabel }}
    </button>
    <button
      v-for="option in options"
      :key="option.id"
      type="button"
      class="pill"
      :class="{ 'pill-active': isActive(option.id) }"
      :aria-pressed="isActive(option.id)"
      @click="select(option.id)"
    >
      {{ option.name }}
    </button>
  </div>
</template>
