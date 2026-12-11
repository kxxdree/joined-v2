<script setup lang="ts">
import { plural } from '@shared/lib'
import UiLightbox from './UiLightbox.vue'
import UiPhoto from './UiPhoto.vue'
import UiSectionHead from './UiSectionHead.vue'
import UiEmpty from './UiEmpty.vue'

withDefaults(defineProps<{ photos: string[]; title?: string; mobileColumns?: 2 | 3 }>(), {
  title: 'Интерьер и события',
  mobileColumns: 3,
})

const current = ref<number | null>(null)
</script>

<template>
  <div>
    <UiSectionHead eyebrow="Галерея" :title="title" :subtitle="`${photos.length} ${plural(photos.length, ['фото', 'фото', 'фото'])}`" />
    <UiEmpty v-if="!photos.length" icon="image" title="Фотографий пока нет" />
    <div v-else class="grid gap-px" :class="mobileColumns === 2 ? 'grid-cols-2 md:grid-cols-3' : 'grid-cols-3'">
      <button
        v-for="(src, i) in photos"
        :key="src"
        type="button"
        class="group relative aspect-3/4 overflow-hidden bg-ink"
        :aria-label="`Открыть фото ${i + 1}`"
        @click="current = i"
      >
        <UiPhoto :src="src" :alt="`Фото ${i + 1}`" class="absolute! inset-0" />
        <!-- затемнение при наведении, как в Instagram -->
        <span class="pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-150 group-hover:bg-black/40 group-focus-visible:bg-black/40" />
      </button>
    </div>

    <UiLightbox v-model="current" :photos="photos" />
  </div>
</template>
