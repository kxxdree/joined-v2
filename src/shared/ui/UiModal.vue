<script lang="ts">
// стек открытых окон - общий для всех UiModal, живёт только на клиенте
const stack: symbol[] = [];
</script>

<script setup lang="ts">
import { lockBodyScroll } from '../lib/bodyScrollLock';
import UiIcon from "./UiIcon.vue";

/** panelClass - доп. классы для самой панели (например, плотнее фон);
 * glass - лёгкое стекло .glass-modal. Размывает страницу слой-затемнение: он «корень фона» для панели,
 * поэтому собственный blur панели страницу не видит */
withDefaults(defineProps<{ title?: string; wide?: boolean; panelClass?: string; glass?: boolean }>(), { wide: false, panelClass: "", glass: false });
const open = defineModel<boolean>({ required: true });

const id = Symbol("modal");
const panel = ref<HTMLElement>();
let opener: HTMLElement | null = null;
let unlockScroll: (() => void) | undefined;

const onKey = (e: KeyboardEvent) => {
  if (stack.at(-1) !== id || !panel.value || e.defaultPrevented) return;
  if (e.key === "Escape") {
    e.preventDefault();
    open.value = false;
  } else if (e.key === "Tab") {
    const focusable = Array.from(panel.value.querySelectorAll<HTMLElement>(
      'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]',
    )).filter(element => element.tabIndex >= 0 && element.getClientRects().length > 0);
    const active = document.activeElement;
    const first = focusable[0];
    const last = focusable.at(-1);
    if (!focusable.some(element => element === active) || active === (e.shiftKey ? first : last)) {
      e.preventDefault();
      (e.shiftKey ? last : first)?.focus();
    }
  }
};
const release = (restoreFocus: boolean) => {
  const i = stack.indexOf(id);
  if (i === -1) return;
  stack.splice(i, 1);
  unlockScroll?.();
  unlockScroll = undefined;
  window.removeEventListener("keydown", onKey);
  if (restoreFocus && opener?.isConnected) opener.focus({ preventScroll: true });
  opener = null;
};
watch(open, async (visible) => {
  if (!import.meta.client) return;
  if (!visible) return release(true);
  opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  stack.push(id);
  unlockScroll = lockBodyScroll();
  window.addEventListener("keydown", onKey);
  await nextTick();
  if (open.value && !panel.value?.contains(document.activeElement)) panel.value?.focus({ preventScroll: true });
}, { immediate: true });
onBeforeUnmount(() => {
  if (import.meta.client) release(false);
});
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-300 ease-[var(--ease-liquid)]"
      enter-from-class="opacity-0 [&>div]:translate-y-6 [&>div]:scale-[0.98]"
      leave-active-class="transition duration-200"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        class="fixed inset-0 z-[100] flex items-end justify-center bg-black/45 sm:items-center sm:p-6"
        :class="glass ? 'backdrop-blur-lg' : 'backdrop-blur-[3px]'"
        @click.self="open = false"
      >
        <div
          ref="panel"
          role="dialog"
          aria-modal="true"
          :aria-label="title"
          tabindex="-1"
          class="glass-strong lg-refract max-h-[92vh] w-full overflow-y-auto rounded-t-[2rem] p-5 outline-none transition-transform duration-300 [--lg-refract-blur:30px] sm:rounded-[2rem] sm:p-8"
          :class="[wide ? 'sm:max-w-3xl' : 'sm:max-w-lg', { 'glass-modal': glass }, panelClass]"
        >
          <div class="mx-auto mb-4 h-1 w-10 rounded-full bg-white/25 sm:hidden" />
          <div class="mb-6 flex items-start justify-between gap-4">
            <h2 class="text-2xl font-medium tracking-tight">{{ title }}</h2>
            <button class="btn-icon size-9" aria-label="Закрыть" @click="open = false">
              <UiIcon name="x" :size="18" />
            </button>
          </div>
          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
