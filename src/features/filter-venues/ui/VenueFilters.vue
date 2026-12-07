<script setup lang="ts">
import { drinks, formats } from '@entities/venue'
import { UiPills } from '@shared/ui'
import type { VenueFilterState } from '../model/filters'

const model = defineModel<VenueFilterState>({ required: true })

</script>

<template>
  <div class="venue-filter-options grid gap-6">
    <div class="grid gap-3 md:grid-cols-[12rem_1fr] md:gap-6">
      <span class="text-xs tracking-widest text-muted uppercase">Формат</span>
      <UiPills v-model="model.formats" :options="formats" multiple :all-label="false" aria-label="Формат заведения" />
    </div>
    <div class="grid gap-3 border-t border-line pt-6 md:grid-cols-[12rem_1fr] md:gap-6">
      <span class="text-xs tracking-widest text-muted uppercase">Бар и кухня</span>
      <UiPills v-model="model.drinks" :options="drinks" multiple :all-label="false" aria-label="Бар и кухня" />
    </div>
  </div>
</template>

<style scoped>
.venue-filter-options :deep(.scroll-x) {
  margin-inline: 0;
  flex-wrap: wrap;
  overflow: visible;
  padding-inline: 0;
}
.venue-filter-options :deep(.pill) {
  min-height: 2.75rem;
}
.venue-filter-options :deep(.pill-active) {
  background: var(--color-accent);
  color: white;
}
.venue-filter-options :deep(.pill-active:hover) {
  background: var(--color-accent-hover);
}
@media (prefers-reduced-motion: reduce) {
  .venue-filter-options :deep(.pill) {
    transition: none;
  }
}
</style>
