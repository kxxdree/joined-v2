<script setup lang="ts">
import { UiPageBackground, UiToaster } from '@shared/ui'
</script>

<template>
  <UiPageBackground />
  <NuxtLoadingIndicator color="linear-gradient(90deg,var(--color-accent),var(--color-sand))" :height="2" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <UiToaster />
</template>
