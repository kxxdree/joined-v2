<script setup lang="ts">
import { BusinessPage } from '@pages/business'

definePageMeta({ layout: false })

useSeoMeta({
  title: 'Joined Business — для владельцев заведений',
  description: 'Joined Business — пространство для заведений на платформе Joined.',
})
</script>

<template>
  <BusinessPage />
</template>
