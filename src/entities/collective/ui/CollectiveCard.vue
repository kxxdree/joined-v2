<script setup lang="ts">
import { genreName } from '@shared/config'
import { UiPhoto } from '@shared/ui'
import type { Collective } from '../model/types'

defineProps<{ collective: Collective }>()
</script>

<template>
  <article class="collective-card group min-w-0">
    <NuxtLink :to="`/collectives/${collective.slug}`" class="block overflow-hidden focus-visible:-outline-offset-2" :aria-label="collective.name">
      <UiPhoto :src="collective.photo" :alt="collective.name" class="aspect-16/10" />
    </NuxtLink>
    <div class="p-5">
      <p class="mb-2 text-xs font-medium tracking-widest text-muted uppercase">DJ-объединение</p>
      <h2 class="font-display text-2xl leading-tight font-semibold tracking-[-0.03em] sm:text-3xl lg:text-[2rem]">
        <NuxtLink :to="`/collectives/${collective.slug}`" class="transition-colors group-hover:text-sand group-focus-within:text-sand">{{ collective.name }}</NuxtLink>
      </h2>
      <p class="mt-2 text-sm leading-relaxed text-muted sm:text-base">{{ collective.short }}</p>
      <ul class="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-soft" aria-label="Музыкальные жанры">
        <li v-for="genre in collective.genres" :key="genre" class="flex items-center gap-2"><span class="size-1 rounded-full bg-accent" aria-hidden="true" />{{ genreName(genre) }}</li>
      </ul>
    </div>
  </article>
</template>

<style scoped>
.collective-card {
  overflow: hidden;
  border: 1px solid var(--color-line);
  border-radius: 0.75rem;
  background: var(--color-surface);
  transition: border-color 0.2s;
}
.collective-card:hover,
.collective-card:focus-within {
  border-color: rgb(255 255 255 / 0.2);
}
@media (prefers-reduced-motion: reduce) {
  .collective-card {
    transition: none;
  }
}
</style>
