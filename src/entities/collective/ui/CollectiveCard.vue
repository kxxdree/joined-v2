<script setup lang="ts">
import { genreName } from '@shared/config'
import { UiCatalogCard } from '@shared/ui'
import type { Collective } from '../model/types'

defineProps<{ collective: Collective }>()
</script>

<template>
  <UiCatalogCard
    :to="`/collectives/${collective.slug}`"
    :photo="collective.photo"
    :title="collective.name"
    variant="portrait"
    eyebrow="DJ-объединение"
    :description="collective.short"
    :tags="collective.genres.map(genreName)"
    tags-label="Музыкальные жанры"
  />
</template>
