<script setup lang="ts">
import UiIcon from './UiIcon.vue'
import UiPhoto from './UiPhoto.vue'

withDefaults(defineProps<{
  to: string
  photo: string
  title: string
  heading?: 'h2' | 'h3' | 'span'
  variant?: 'landscape' | 'portrait'
  eyebrow?: string
  description?: string
  tags?: string[]
  tagsLabel?: string
}>(), { heading: 'h2', variant: 'landscape' })

const titleId = useId()
</script>

<template>
  <component :is="heading === 'span' ? 'div' : 'article'" class="relative min-w-0">
    <NuxtLink
      :to="to"
      :aria-labelledby="titleId"
      class="catalog-cover rim group relative isolate flex flex-col justify-end rounded-lg focus-visible:outline-sand"
      :class="[
        variant === 'portrait' ? 'aspect-3/4 focus-visible:outline-offset-3' : 'aspect-4/3',
        $slots.actions ? 'pt-14' : 'pt-5',
      ]"
    >
      <UiPhoto :src="photo" class="catalog-cover-photo inset-0 -z-10 rounded-lg" />
      <div
        class="catalog-cover-caption min-w-0 rounded-b-lg"
        :class="[
          variant === 'portrait'
            ? 'catalog-cover-caption--portrait flex items-end justify-between gap-2 px-3 pt-12 pb-3 md:px-4 lg:px-5 lg:pt-16 lg:pb-5'
            : 'px-4 pt-9 pb-4 sm:px-5 sm:pb-5',
          variant === 'portrait' && eyebrow && 'catalog-cover-caption--with-eyebrow',
        ]"
      >
        <div class="min-w-0">
          <p v-if="eyebrow" class="mb-1 text-[11px] font-medium tracking-wide text-soft uppercase">{{ eyebrow }}</p>
          <component
            :is="heading"
            :id="titleId"
            class="block leading-tight wrap-anywhere"
            :class="variant === 'portrait'
              ? 'text-3xl font-medium sm:text-[clamp(1.125rem,2.4vw,2rem)]'
              : 'text-[clamp(1.25rem,2.1vw,1.75rem)] font-semibold transition-colors group-hover:text-sand'"
          >
            {{ title }}
          </component>
          <p v-if="description" class="mt-1 text-xs leading-snug wrap-anywhere text-soft sm:text-sm">{{ description }}</p>
          <ul v-if="tags?.length" class="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-soft" :aria-label="tagsLabel">
            <li v-for="tag in tags" :key="tag" class="flex items-center gap-2">
              <span class="size-1 rounded-full bg-accent" aria-hidden="true" />
              {{ tag }}
            </li>
          </ul>
        </div>
        <span
          v-if="variant === 'portrait'"
          class="glass-item glass-on-media grid size-10 shrink-0 place-items-center text-accent-text group-hover:text-sand group-focus-visible:text-sand motion-safe:transition-colors sm:size-8 lg:size-10"
        >
          <UiIcon name="arrow-up-right" :size="20" />
        </span>
      </div>
    </NuxtLink>
    <div v-if="$slots.actions" class="absolute top-3 right-3 [&>button]:bg-ink/75 [&>button:hover]:bg-ink/95">
      <slot name="actions" />
    </div>
  </component>
</template>

<style scoped>
.catalog-cover-photo {
  position: absolute;
}

.catalog-cover-caption {
  background: linear-gradient(to top, rgb(var(--glass-channels) / 0.99), rgb(var(--glass-channels) / 0.92) calc(100% - 2.25rem), transparent);
}

.catalog-cover-caption--portrait {
  background: linear-gradient(to top, rgb(var(--glass-channels) / 0.99), rgb(var(--glass-channels) / 0.92) var(--catalog-caption-dark-stop, 42%), transparent);
}

.catalog-cover-caption--with-eyebrow {
  --catalog-caption-dark-stop: max(42%, calc(100% - 3rem));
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
