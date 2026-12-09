<script setup lang="ts">
import UiPhoto from './UiPhoto.vue'

withDefaults(defineProps<{
  to: string
  photo: string
  title: string
  heading?: 'h2' | 'h3'
  eyebrow: string
  description: string
  tags: string[]
  tagsLabel: string
}>(), { heading: 'h2' })

const titleId = useId()
</script>

<template>
  <article class="relative min-w-0">
    <NuxtLink
      :to="to"
      :aria-labelledby="titleId"
      class="catalog-cover group relative isolate flex aspect-4/3 flex-col justify-end rounded-lg focus-visible:outline-sand"
      :class="$slots.actions ? 'pt-14' : 'pt-5'"
    >
      <UiPhoto :src="photo" class="catalog-cover-photo inset-0 -z-10 rounded-lg" />
      <div class="catalog-cover-caption min-w-0 rounded-b-lg px-4 pt-9 pb-4 sm:px-5 sm:pb-5">
        <p class="text-[11px] font-medium tracking-wide text-soft uppercase">{{ eyebrow }}</p>
        <component
          :is="heading"
          :id="titleId"
          class="mt-1 text-[clamp(1.25rem,2.1vw,1.75rem)] leading-tight font-semibold wrap-anywhere transition-colors group-hover:text-sand"
        >
          {{ title }}
        </component>
        <p class="mt-1 text-xs leading-snug wrap-anywhere text-soft sm:text-sm">{{ description }}</p>
        <ul v-if="tags.length" class="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-soft" :aria-label="tagsLabel">
          <li v-for="tag in tags" :key="tag" class="flex items-center gap-2">
            <span class="size-1 rounded-full bg-accent" aria-hidden="true" />
            {{ tag }}
          </li>
        </ul>
      </div>
    </NuxtLink>
    <div v-if="$slots.actions" class="absolute top-3 right-3 [&>button]:bg-ink/75 [&>button:hover]:bg-ink/95">
      <slot name="actions" />
    </div>
  </article>
</template>

<style scoped>
.catalog-cover-photo {
  position: absolute;
}

.catalog-cover-caption {
  background: linear-gradient(to top, rgb(0 0 0 / 94%), rgb(0 0 0 / 83%) calc(100% - 2.25rem), transparent);
}

@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .catalog-cover-photo :deep(img) {
    transition: scale 420ms var(--ease-liquid);
  }

  .catalog-cover:hover .catalog-cover-photo :deep(img) {
    scale: 1.055;
  }
}
</style>
