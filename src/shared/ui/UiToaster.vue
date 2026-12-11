<script setup lang="ts">
import { useToast } from '../lib/toast'
import UiIcon from './UiIcon.vue'

const { toasts } = useToast()
const route = useRoute()
</script>

<template>
  <div class="pointer-events-none fixed inset-x-0 z-[200] flex flex-col items-center gap-2 px-4"
    :class="route.name === 'business-dashboard' ? 'bottom-[calc(10rem+env(safe-area-inset-bottom))] sm:bottom-[calc(6rem+env(safe-area-inset-bottom))]' : 'bottom-[max(1rem,env(safe-area-inset-bottom))]'" aria-live="polite">
    <TransitionGroup
      enter-active-class="motion-safe:transition motion-safe:duration-300 ease-[var(--ease-liquid)]"
      enter-from-class="opacity-0 motion-safe:translate-y-2"
      leave-active-class="motion-safe:transition-opacity motion-safe:duration-200"
      leave-to-class="opacity-0"
    >
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="glass-strong flex max-w-full items-center gap-3 rounded-xl px-3 py-2.5 pr-4 text-sm leading-snug font-medium sm:max-w-sm"
        :class="toast.kind === 'error' ? 'text-(--glass-error)' : 'text-soft'"
      >
        <span class="grid size-8 shrink-0 place-items-center rounded-lg" :class="toast.kind === 'error' ? 'glass-error' : 'bg-accent-deep text-accent-text'">
          <UiIcon :name="toast.kind === 'error' ? 'info' : 'check'" :size="16" />
        </span>
        <span class="min-w-0 wrap-anywhere">{{ toast.text }}</span>
      </div>
    </TransitionGroup>
  </div>
</template>
