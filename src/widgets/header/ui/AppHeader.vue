<script setup lang="ts">
import { isVenueManager, useSession, userProfilePath } from '@entities/session'
import { useVenueCatalog, venueDashboardPath } from '@entities/venue'
import { UiIcon } from '@shared/ui'

const props = defineProps<{ accountOnly?: boolean }>()

const { user, logout, profileId } = useSession()
const { getVenue } = useVenueCatalog()
const route = useRoute()
const open = ref(false)
const scrolled = ref(false)

const links = [
  { to: '/', label: 'Главная' },
  { to: '/venues', label: 'Места' },
  { to: '/events', label: 'Афиша' },
  { to: '/collectives', label: 'Объединения' },
  // { to: '/artists', label: 'Артисты' }, // раздел артистов временно скрыт
]
const navigationLinks = computed(() => props.accountOnly ? [] : links)
const hasBusinessProfile = computed(() => !!user.value && isVenueManager(user.value.role))
const profilePath = computed(() => {
  if (!hasBusinessProfile.value) return userProfilePath(profileId.value)
  const assignment = user.value?.venueSlug
  return venueDashboardPath(assignment ? getVenue(assignment)?.slug ?? assignment : undefined)
})

const isActive = (to: string) => (to === '/' ? route.path === '/' : route.path.startsWith(to))

const onScroll = () => { scrolled.value = window.scrollY > 12 }
onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))

watch(() => route.fullPath, () => { open.value = false })
watch(open, (v) => {
  if (import.meta.client) document.body.style.overflow = v ? 'hidden' : ''
})
</script>

<template>
  <header class="sticky top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
    <!-- Минималистичная шапка: название слева, ссылки простым текстом справа, без кнопок и капсулы.
         Над первым экраном без фона; при прокрутке - лёгкая тёмная размытая подложка, чтобы текст читался.
         Высота и отступы прежние (h-16 + pt-3/sm:pt-4): страницы, заезжающие под шапку, сдвинуты ровно на неё -->
    <div
      class="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 rounded-2xl px-4 transition-[background-color,backdrop-filter] duration-500 sm:px-5"
      :class="scrolled ? 'bg-ink/60 backdrop-blur-xl' : ''"
    >
      <!-- Название без иконки, обычными буквами - как «Joined©» на главной -->
      <NuxtLink to="/" class="text-2xl font-medium tracking-[-0.04em] transition-opacity duration-300 hover:opacity-70" aria-label="Joined - на главную">Joined</NuxtLink>

      <nav class="hidden items-center gap-7 text-base md:flex" aria-label="Основная навигация">
        <NuxtLink
          v-for="l in navigationLinks"
          :key="l.to"
          :to="l.to"
          class="transition-colors"
          :class="isActive(l.to) ? 'text-white' : 'text-white/70 hover:text-white'"
        >
          {{ l.label }}
        </NuxtLink>
        <template v-if="user">
          <NuxtLink :to="profilePath" class="transition-colors" :class="isActive(profilePath) ? 'text-white' : 'text-white/70 hover:text-white'">Профиль</NuxtLink>
          <button class="text-white/70 transition-colors hover:text-white" @click="logout()">Выйти</button>
        </template>
        <NuxtLink
          v-else
          to="/login"
          class="transition-colors"
          :class="isActive('/login') ? 'text-white' : 'text-white/70 hover:text-white'"
        >
          Войти
        </NuxtLink>
      </nav>

      <button class="-mr-1 grid size-10 place-items-center text-white/80 transition-colors hover:text-white md:hidden" :aria-expanded="open" aria-label="Меню" @click="open = !open">
        <UiIcon :name="open ? 'x' : 'menu'" :size="22" />
      </button>
    </div>

    <!-- Подложка под мобильным меню: затемняет экран, тап вне меню закрывает его -->
    <Transition enter-active-class="transition duration-300" enter-from-class="opacity-0" leave-active-class="transition duration-200" leave-to-class="opacity-0">
      <div v-if="open" class="fixed inset-0 -z-10 bg-black/60 backdrop-blur-sm md:hidden" aria-hidden="true" @click="open = false" />
    </Transition>

    <!-- Мобильное меню: стеклянный лист -->
    <Transition
      enter-active-class="transition duration-400 ease-[var(--ease-liquid)]"
      enter-from-class="opacity-0 -translate-y-3 scale-[0.98]"
      leave-active-class="transition duration-200"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div v-if="open" class="glass-strong fixed inset-x-3 top-[5.25rem] max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-[2rem] p-3 md:hidden">
        <nav class="flex flex-col">
          <NuxtLink
            v-for="l in navigationLinks"
            :key="l.to"
            :to="l.to"
            class="flex items-center rounded-lg px-4 py-3.5 text-xl font-medium tracking-tight transition-colors"
            :class="isActive(l.to) ? 'bg-soft text-ink' : 'text-white/75 hover:bg-white/10'"
          >
            {{ l.label }}
          </NuxtLink>

          <div class="flex flex-col gap-2 px-1 pb-1" :class="{ 'mt-6': navigationLinks.length }">
            <template v-if="user">
              <NuxtLink :to="profilePath" class="py-4" :class="hasBusinessProfile ? 'btn-dark' : 'btn-primary'">Профиль</NuxtLink>
              <button class="btn-dark py-4" @click="logout()">Выйти</button>
            </template>
            <template v-else>
              <NuxtLink to="/login" class="btn-primary py-4">Войти</NuxtLink>
              <NuxtLink to="/register" class="btn-dark py-4">Регистрация</NuxtLink>
            </template>
          </div>
        </nav>
      </div>
    </Transition>
  </header>
</template>
