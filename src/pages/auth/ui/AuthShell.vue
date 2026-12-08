<script setup lang="ts">
import { UiIcon } from "@shared/ui";

defineProps<{ title: string; subtitle: string; background: string }>();

const modes = [
  { to: "/login", label: "Вход" },
  { to: "/register", label: "Регистрация" },
];
</script>

<template>
  <section class="relative isolate -mt-19 grid min-h-dvh grid-cols-1 place-items-center overflow-hidden px-4 py-10 pt-29 sm:-mt-20 sm:pt-30">
    <div class="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
      <img :src="background" alt="" fetchpriority="high" decoding="async" class="absolute inset-0 h-full w-full object-cover object-center">
      <div class="absolute inset-0 bg-ink/40" />
      <div class="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-b from-transparent to-ink" />
    </div>

    <div class="glass glass-clear lg-refract w-full max-w-md min-w-0 rounded-[2.5rem] p-6 sm:p-8">
      <!-- Шапка: назад, переключатель «Вход | Регистрация», закрыть -->
      <div class="mb-8 flex items-center justify-between gap-2">
        <NuxtLink to="/" class="btn-icon size-9 bg-transparent" aria-label="Назад на главную"><UiIcon name="chevron-left" :size="20" /></NuxtLink>
        <nav class="segmented min-w-0 grid-cols-[auto_auto] [&>a]:px-1.5 [&>a]:text-[11px] min-[360px]:[&>a]:px-3 min-[360px]:[&>a]:text-xs" aria-label="Вход или регистрация">
          <NuxtLink v-for="m in modes" :key="m.to" :to="m.to">{{ m.label }}</NuxtLink>
        </nav>
        <NuxtLink to="/" class="btn-icon size-9 bg-transparent" aria-label="Закрыть"><UiIcon name="x" :size="20" /></NuxtLink>
      </div>

      <!-- Заголовок градиентом белый → персик, как кремовый текст на стекле.
           Размер под самое длинное слово («Присоединяйтесь»): на телефоне и десктопе без переноса -->
      <h1 class="h-display text-liquid text-xl leading-[1.05] min-[360px]:text-2xl sm:text-[2rem]">{{ title }}</h1>
      <p class="mt-3 mb-8 text-sm text-soft">{{ subtitle }}</p>
      <slot />
    </div>
  </section>
</template>
