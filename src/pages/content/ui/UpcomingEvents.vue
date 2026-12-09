<script setup lang="ts">
import { useCurrentCity } from '@entities/city'
import { byDateTime, isUpcoming, useEventCatalog } from '@entities/event'
import { useVenueCatalog } from '@entities/venue'
import { formatDay } from '@shared/lib'
import { UiIcon } from '@shared/ui'

const { city, cityId } = useCurrentCity()
const { events } = useEventCatalog()
const { getVenue } = useVenueCatalog()
const headingId = useId()

const upcomingEvents = computed(() => events.value
  .flatMap((event) => {
    if (!isUpcoming(event)) return []

    const venue = getVenue(event.venue)
    return venue?.city === cityId.value ? [{ event, venue }] : []
  })
  .sort((a, b) => byDateTime(a.event, b.event))
  .slice(0, 3),
)
</script>

<template>
  <section v-if="upcomingEvents.length" class="mt-12 sm:mt-16" :aria-labelledby="headingId">
    <div class="mb-5 flex flex-wrap items-baseline gap-x-4 gap-y-2">
      <h2 :id="headingId" class="h-display text-2xl sm:text-3xl">Ближайшие события</h2>
      <span class="text-sm text-muted">{{ city.name }}</span>
    </div>

    <ul role="list" class="grid gap-2 md:grid-cols-3 md:gap-3 lg:gap-5">
      <li v-for="{ event, venue } in upcomingEvents" :key="event.id">
        <NuxtLink
          :to="{ path: '/events', query: { event: event.id } }"
          class="group flex h-full items-center gap-3 rounded-lg border border-line bg-[#222225]/95 p-4 transition-colors hover:border-sand/30 hover:bg-[#303033] focus-visible:outline-sand"
        >
          <div class="min-w-0 flex-1">
            <time :datetime="`${event.date}T${event.time}`" class="block text-xs font-medium text-sand">
              {{ formatDay(event.date) }} · {{ event.time }}
            </time>
            <p class="mt-1 leading-snug font-medium wrap-break-word">{{ event.title }}</p>
            <p class="mt-1 text-xs wrap-break-word text-muted">{{ venue.name }}</p>
          </div>
          <UiIcon name="arrow-up-right" :size="18" class="text-muted transition-colors group-hover:text-sand" />
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>
