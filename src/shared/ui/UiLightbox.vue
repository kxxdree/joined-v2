<script setup lang="ts">
import UiIcon from './UiIcon.vue'
import UiPhoto from './UiPhoto.vue'

/** Просмотр фото как в Instagram: кадр 3:4, свайп со снапом, круглые стрелки поверх фото, счётчик.
 * v-model - индекс открытого фото (null - закрыт); contain - показывать фото целиком, без обрезки (меню) */
const props = withDefaults(defineProps<{ photos: string[]; alt?: (i: number) => string; contain?: boolean; label?: string }>(), {
  alt: (i: number) => `Фото ${i + 1}`,
  contain: false,
  label: 'Просмотр фотографий',
})
const current = defineModel<number | null>({ required: true })
const track = ref<HTMLElement>()
const dialog = ref<HTMLElement>()
const closeButton = ref<HTMLButtonElement>()
let opener: HTMLElement | null = null

// Индекс по позиции прокрутки: листается свайпом/тачпадом, стрелками и клавиатурой
const onScroll = () => {
  const trackElement = track.value
  if (trackElement && current.value !== null) current.value = Math.round(trackElement.scrollLeft / trackElement.clientWidth)
}
const scrollToPhoto = (i: number) => {
  const trackElement = track.value
  if (!trackElement) return
  const targetPhotoIndex = Math.min(Math.max(i, 0), props.photos.length - 1)
  trackElement.scrollTo({
    left: targetPhotoIndex * trackElement.clientWidth,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  })
}
const close = () => { current.value = null }

const onKey = (e: KeyboardEvent) => {
  if (current.value === null) return
  if (e.key === 'Escape') {
    e.preventDefault()
    close()
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault()
    scrollToPhoto(current.value + (e.key === 'ArrowLeft' ? -1 : 1))
  } else if (e.key === 'Tab') {
    const buttons = Array.from(dialog.value?.querySelectorAll<HTMLButtonElement>('button') ?? [])
      .filter(button => button.getClientRects().length > 0)
    if (!buttons.length) return
    const focused = buttons.findIndex(button => button === document.activeElement)
    const next = focused === -1 ? (e.shiftKey ? buttons.length - 1 : 0) : (focused + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length
    e.preventDefault()
    buttons[next]?.focus()
  }
}

const unlock = () => {
  document.body.style.overflow = ''
  document.body.style.paddingRight = ''
  window.removeEventListener('keydown', onKey)
}
// Открытие: блокируем прокрутку страницы и сразу (без анимации) встаём на нужное фото
watch(() => current.value !== null, async (isOpen) => {
  if (!import.meta.client) return
  if (isOpen) {
    opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    document.body.style.paddingRight = `${window.innerWidth - document.documentElement.clientWidth}px`
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    await nextTick()
    if (track.value && current.value !== null) track.value.scrollLeft = current.value * track.value.clientWidth
    closeButton.value?.focus({ preventScroll: true })
  } else {
    unlock()
    opener?.focus({ preventScroll: true })
    opener = null
  }
})
onBeforeUnmount(() => { if (import.meta.client && current.value !== null) unlock() })
</script>

<template>
  <Teleport to="body">
    <Transition enter-active-class="transition-opacity duration-200 motion-reduce:transition-none" enter-from-class="opacity-0" leave-active-class="transition-opacity duration-150 motion-reduce:transition-none" leave-to-class="opacity-0">
      <div v-if="current !== null" ref="dialog" class="fixed inset-0 z-[100] flex items-center justify-center bg-black/85" role="dialog" aria-modal="true" :aria-label="label" @click.self="close">
        <button ref="closeButton" type="button" class="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-[max(0.75rem,env(safe-area-inset-right))] z-10 grid size-11 place-items-center rounded-full bg-black/70 text-white/90 hover:text-white" aria-label="Закрыть" @click="close">
          <UiIcon name="x" :size="26" />
        </button>

        <div class="relative aspect-3/4 w-[min(100vw,calc(92dvh*3/4))] overflow-hidden bg-ink sm:rounded-md">
          <div
            ref="track"
            class="flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            @scroll.passive="onScroll"
          >
            <div v-for="(src, i) in photos" :key="i" class="relative h-full w-full shrink-0 snap-center snap-always">
              <img v-if="contain" :src="src" :alt="alt(i)" loading="lazy" class="absolute inset-0 h-full w-full object-contain">
              <UiPhoto v-else :src="src" :alt="alt(i)" class="absolute! inset-0" />
            </div>
          </div>

          <button
            v-show="current > 0"
            type="button"
            class="absolute top-1/2 left-3 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-black shadow transition-colors hover:bg-white max-sm:hidden"
            aria-label="Предыдущее фото"
            @click="scrollToPhoto(current - 1)"
          >
            <UiIcon name="chevron-left" :size="16" />
          </button>
          <button
            v-show="current < photos.length - 1"
            type="button"
            class="absolute top-1/2 right-3 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-black shadow transition-colors hover:bg-white max-sm:hidden"
            aria-label="Следующее фото"
            @click="scrollToPhoto(current + 1)"
          >
            <UiIcon name="chevron-right" :size="16" />
          </button>

          <span v-if="photos.length > 1" class="pointer-events-none absolute top-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white tabular-nums">
            {{ current + 1 }}/{{ photos.length }}
          </span>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
