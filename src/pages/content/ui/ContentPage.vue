<script setup lang="ts">
import { CitySelect } from '@features/select-city'
import collectivesImage from '@shared/assets/images/content/collectives.jpg'
import eventsImage from '@shared/assets/images/content/events.jpg'
import venueImage from '@shared/assets/images/content/venue.jpg'
import { useImageAssetResolver } from '@shared/lib'
import { UiCatalogCard } from '@shared/ui'
import UpcomingEvents from './UpcomingEvents.vue'

const resolveImageAsset = useImageAssetResolver()

const sections = [
  { to: '/venues', label: 'Места', image: resolveImageAsset(venueImage) },
  { to: '/events', label: 'Афиша', image: resolveImageAsset(eventsImage) },
  { to: '/collectives', label: 'Объединения', image: resolveImageAsset(collectivesImage) },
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
          <UiCatalogCard :to="section.to" :photo="section.image" :title="section.label" heading="span" variant="portrait" />
        </li>
      </ul>
    </nav>

    <UpcomingEvents />
  </div>
</template>
