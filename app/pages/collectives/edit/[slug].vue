<script setup lang="ts">
import { CollectiveEditPage } from '@pages/collective'

definePageMeta({ name: 'collective-editor', middleware: 'auth', roles: ['artist'], layout: 'dashboard' })
</script>

<template>
  <CollectiveEditPage />
</template>
