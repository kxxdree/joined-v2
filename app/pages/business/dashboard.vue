<script setup lang="ts">
import { BusinessDashboardPage } from '@pages/business'

definePageMeta({ layout: 'dashboard', middleware: 'auth', roles: ['venue', 'admin'] })
</script>

<template>
  <BusinessDashboardPage />
</template>
