<script setup lang="ts">
import { UiPhotoGallery } from '@shared/ui'
defineProps<{ photos: string[] }>()
</script>

<template><UiPhotoGallery :photos="photos" :mobile-columns="2" /></template>
