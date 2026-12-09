<script setup lang="ts">
import { UiPhoto } from '@shared/ui'
import type { BusinessMedia } from '../model/landing'

defineProps<{ media: BusinessMedia }>()
</script>

<template>
  <UiPhoto :src="media.src" :alt="media.alt" class="media-tile" />
</template>

<style scoped>
.media-tile {
  min-width: 0;
  border-radius: var(--tile-radius);
}
</style>
