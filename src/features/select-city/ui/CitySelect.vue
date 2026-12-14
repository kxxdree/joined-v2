<script setup lang="ts">
import { useCurrentCity } from '@entities/city'
import { useResponsivePopup, useToast } from '@shared/lib'
import { UiIcon, UiModal } from '@shared/ui'

const props = defineProps<{ inline?: boolean; modal?: boolean }>()

const { cityId, city, cities, detect, locating } = useCurrentCity()
const { push } = useToast()
const { open, isSheet, toggle } = useResponsivePopup(() => props.modal)
const input = ref<HTMLInputElement>()
const trigger = ref<HTMLButtonElement>()
const searchQuery = ref('')
let detectionAttempt = 0

const filteredCities = computed(() => {
  const normalizedSearchQuery = searchQuery.value.trim().toLowerCase()
  return normalizedSearchQuery ? cities.filter(c => c.name.toLowerCase().includes(normalizedSearchQuery)) : cities
})

// при открытии - фокус в поиск (в модалке на телефоне - нет, чтобы не выскакивала клавиатура), при закрытии - сброс запроса
watch(open, (isOpen) => {
  if (isOpen && !isSheet.value) nextTick(() => input.value?.focus())
  else if (!isOpen) {
    detectionAttempt++
    searchQuery.value = ''
  }
})

const selectCity = (id: string) => {
  cityId.value = id
  open.value = false
  if (!isSheet.value) trigger.value?.focus()
}

const detectCity = async () => {
  if (locating.value) return
  const attempt = ++detectionAttempt
  const id = await detect()
  if (attempt !== detectionAttempt || !open.value) return
  if (id) selectCity(id)
  push(id ? `Ваш город: ${city.value.name}` : 'Не удалось определить геолокацию')
}
const closeDropdown = () => {
  if (!open.value || isSheet.value) return
  open.value = false
  trigger.value?.focus()
}
</script>

<template>
  <div ref="root" class="relative" @keydown.esc="closeDropdown">
    <button ref="trigger" type="button" :class="inline ? 'flex h-full items-center gap-2 px-3 text-sm whitespace-nowrap transition-colors hover:text-sand' : 'pill'" :aria-expanded="open" @click="toggle">
      <slot>
        <UiIcon name="pin" :size="16" class="text-accent-text" />
        {{ city.name }}
        <UiIcon name="chevron-down" :size="16" class="text-muted transition-transform duration-300" :class="{ 'rotate-180': open }" />
      </slot>
    </button>
    <Transition
      enter-active-class="transition duration-300 ease-[var(--ease-liquid)]"
      enter-from-class="opacity-0 -translate-y-2 scale-95"
      leave-active-class="transition duration-150"
      leave-to-class="opacity-0 scale-95"
    >
      <div v-if="open && !isSheet" class="absolute top-full z-40 mt-2 w-64 origin-top rounded-xl bg-[#241b1a] p-1 shadow-[0_16px_40px_-12px_rgb(0_0_0/0.8)]" :class="inline ? 'left-0' : 'left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0'">
        <button type="button" class="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-accent-text hover:bg-white/10 disabled:opacity-50" :disabled="locating" @click="detectCity">
          <UiIcon name="locate" :size="16" />
          {{ locating ? 'Определяем…' : 'Определить автоматически' }}
        </button>
        <div class="mx-3 my-1 h-px bg-line" />
        <label class="mb-1 flex items-center gap-2 rounded-lg bg-white/5 px-3">
          <UiIcon name="search" :size="16" class="shrink-0 text-muted" />
          <input
            ref="input"
            v-model="searchQuery"
            type="search"
            placeholder="Найти город"
            class="w-full bg-transparent py-2.5 text-sm placeholder:text-muted"
            aria-label="Поиск города"
            @keydown.enter.prevent="filteredCities[0] && selectCity(filteredCities[0].id)"
          >
        </label>
        <div class="max-h-64 overflow-y-auto">
          <button
            v-for="cityOption in filteredCities"
            :key="cityOption.id"
            type="button"
            class="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm hover:bg-white/10"
            @click="selectCity(cityOption.id)"
          >
            {{ cityOption.name }}
            <UiIcon v-if="cityOption.id === cityId" name="check" :size="16" class="text-accent-text" />
          </button>
          <p v-if="!filteredCities.length" class="px-3 py-2.5 text-sm text-muted">Город не найден</p>
        </div>
      </div>
    </Transition>

    <UiModal :model-value="open && isSheet" title="Город" :glass="modal" :panel-class="modal ? '' : '[--lg-tint:rgb(26_21_22/0.92)]'" @update:model-value="open = $event">
      <div class="-mx-2">
        <button type="button" class="flex w-full items-center gap-2 rounded-lg px-3 py-3.5 text-left text-base text-accent-text hover:bg-white/10 disabled:opacity-50" :disabled="locating" @click="detectCity">
          <UiIcon name="locate" :size="18" />
          {{ locating ? 'Определяем…' : 'Определить автоматически' }}
        </button>
        <label class="my-2 flex items-center gap-2 rounded-lg bg-white/5 px-3">
          <UiIcon name="search" :size="18" class="shrink-0 text-muted" />
          <input
            v-model="searchQuery"
            type="search"
            placeholder="Найти город"
            class="w-full bg-transparent py-3 text-base placeholder:text-muted"
            aria-label="Поиск города"
            @keydown.enter.prevent="filteredCities[0] && selectCity(filteredCities[0].id)"
          >
        </label>
        <div class="h-[min(24rem,50dvh)] overflow-y-auto">
          <button
            v-for="cityOption in filteredCities"
            :key="cityOption.id"
            type="button"
            class="flex w-full items-center justify-between rounded-lg px-3 py-3.5 text-left text-base hover:bg-white/10"
            @click="selectCity(cityOption.id)"
          >
            {{ cityOption.name }}
            <UiIcon v-if="cityOption.id === cityId" name="check" :size="18" class="text-accent-text" />
          </button>
          <p v-if="!filteredCities.length" class="px-3 py-3.5 text-base text-muted">Город не найден</p>
        </div>
      </div>
    </UiModal>
  </div>
</template>
