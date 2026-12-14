<script setup lang="ts">
import { genreName } from '@shared/config'
import { UiCatalogCard, UiPhoto } from '@shared/ui'
import { formatName } from '../model/dictionaries'
import type { Venue } from '../model/types'

defineProps<{ venue: Venue; variant: 'guide' | 'catalog' }>()
</script>

<template>
  <UiCatalogCard
    v-if="variant === 'catalog'"
    :to="`/venues/${venue.slug}`"
    :photo="venue.photo"
    :title="venue.name"
    heading="h3"
    variant="portrait"
    :eyebrow="formatName(venue.format)"
    :description="venue.address"
    :tags="venue.genres.slice(0, 2).map(genreName)"
    tags-label="Музыкальные жанры"
  >
    <template v-if="$slots.actions" #actions><slot name="actions" /></template>
  </UiCatalogCard>

  <article v-else class="group min-w-0">
    <div class="relative">
      <NuxtLink :to="`/venues/${venue.slug}`" class="block overflow-hidden rounded-lg focus-visible:-outline-offset-2" :aria-label="venue.name">
        <UiPhoto :src="venue.photo" :alt="venue.name" class="aspect-16/10" />
      </NuxtLink>
      <div class="absolute top-3 right-3 sm:top-4 sm:right-4"><slot name="actions" /></div>
    </div>

    <div class="pt-5 sm:pt-6">
      <p class="mb-2 text-xs font-medium tracking-widest text-muted uppercase">{{ formatName(venue.format) }}</p>
      <h3 class="font-display text-2xl leading-tight font-semibold tracking-[-0.03em] sm:text-3xl lg:text-[2rem]">
        <NuxtLink :to="`/venues/${venue.slug}`" class="transition-colors group-hover:text-sand group-focus-within:text-sand">{{ venue.name }}</NuxtLink>
      </h3>
      <p class="mt-2 text-sm leading-relaxed text-muted sm:text-base">{{ venue.address }}</p>
      <ul v-if="venue.genres.length" class="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-soft" aria-label="Музыкальные жанры">
        <li v-for="genre in venue.genres.slice(0, 2)" :key="genre" class="flex items-center gap-2">
          <span class="size-1 rounded-full bg-accent" aria-hidden="true" />
          {{ genreName(genre) }}
        </li>
      </ul>
    </div>
  </article>
</template>
