<script setup lang="ts">
import { CitySelect } from '@features/select-city'
import collectiveImage from '@shared/assets/images/background-login.jpg'
import venueImage from '@shared/assets/images/venue.jpg'
import { useImageAssetUrl } from '@shared/lib'
import { UiPhoto } from '@shared/ui'
import UpcomingEvents from './UpcomingEvents.vue'

const sections = [
  { to: '/venues', label: 'Места', image: useImageAssetUrl(venueImage) },
  { to: '/events', label: 'Афиша', image: '/posters/lineup-4.jpg' },
  { to: '/collectives', label: 'Объединения', image: useImageAssetUrl(collectiveImage) },
]

useHead({ title: 'Разделы - Joined' })
</script>

<template>
  <div class="container-x pt-5 sm:pt-8 lg:pt-10">
    <CitySelect class="mb-4 w-fit [&>button]:min-h-11" />

    <nav aria-labelledby="content-title">
      <h1 id="content-title" class="sr-only">Разделы Joined</h1>

      <ul role="list" class="grid gap-x-3 gap-y-4 sm:grid-cols-3 lg:gap-x-5">
        <li v-for="section in sections" :key="section.to">
          <NuxtLink :to="section.to" class="section-link block rounded-lg">
            <UiPhoto :src="section.image" class="section-image aspect-3/4 rounded-lg">
              <span class="section-caption absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 px-3 pt-12 pb-3 md:px-4 lg:px-5 lg:pt-16 lg:pb-5">
                <span class="text-2xl leading-tight font-medium sm:text-[clamp(1.125rem,2.4vw,2rem)]">
                  {{ section.label }}
                </span>
              </span>
            </UiPhoto>
          </NuxtLink>
        </li>
      </ul>
    </nav>

    <UpcomingEvents />
  </div>
</template>

<style scoped>
.section-caption {
  background: linear-gradient(to top, rgb(0 0 0 / 94%), rgb(0 0 0 / 82%) 42%, transparent);
}

.section-image :deep(img) {
  transition: scale 420ms var(--ease-liquid);
}

.section-arrow {
  transition: background-color 200ms var(--ease-liquid), color 200ms var(--ease-liquid);
}

.section-link:focus-visible {
  outline-color: var(--color-sand);
  outline-offset: 3px;
}

.section-link:focus-visible .section-arrow {
  background-color: var(--color-sand);
  color: var(--color-ink);
}

@media (hover: hover) {
  .section-link:hover .section-arrow {
    background-color: var(--color-sand);
    color: var(--color-ink);
  }
}

@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .section-link:hover .section-image :deep(img) {
    scale: 1.055;
  }
}

.section-link:active .section-arrow {
  background-color: var(--color-accent);
  color: var(--color-ink);
}
</style>
