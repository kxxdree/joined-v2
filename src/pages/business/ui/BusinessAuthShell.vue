<script setup lang="ts">
import { useImageAssetResolver } from '@shared/lib'
import background from '@shared/assets/images/business-auth-bg.jpg'
import { UiIcon, UiLogo } from '@shared/ui'

const resolveImageAsset = useImageAssetResolver()

defineProps<{ title: string; description: string; actionTo: string; actionLabel: string }>()
</script>

<template>
  <main class="relative isolate min-h-dvh bg-ink px-4 py-6 sm:px-8 sm:py-10">
    <img :src="resolveImageAsset(background)" alt="" fetchpriority="high" decoding="async" class="pointer-events-none absolute inset-0 -z-10 size-full object-cover object-bottom" />

    <div class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
      <UiLogo />
      <NuxtLink :to="actionTo" class="btn-ghost min-h-11">{{ actionLabel }}</NuxtLink>
    </div>

    <section class="mx-auto mt-10 w-full max-w-xl rounded-[var(--radius-card)] border border-line bg-ink/85 p-5 sm:mt-16 sm:p-9" aria-labelledby="business-form-title">
      <NuxtLink to="/business" class="mb-5 inline-flex min-h-11 items-center gap-2 text-sm text-soft hover:text-sand">
        <UiIcon name="chevron-left" :size="16" /> Для заведений
      </NuxtLink>

      <h1 id="business-form-title" class="h-display text-3xl leading-tight sm:text-4xl">{{ title }}</h1>
      <p class="mt-3 mb-7 text-sm leading-relaxed text-muted">{{ description }}</p>
      <slot />
    </section>
  </main>
</template>
