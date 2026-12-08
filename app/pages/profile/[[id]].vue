<script setup lang="ts">
import { ProfilePage } from '@pages/profile'

definePageMeta({ name: 'profile', middleware: 'auth' })
</script>

<template>
  <ProfilePage />
</template>
