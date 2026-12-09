<script setup lang="ts">
import { BusinessDashboardPage } from '@pages/business'

definePageMeta({ name: 'business-dashboard', layout: 'dashboard', middleware: 'auth', roles: ['venue', 'admin'], key: false })
</script>

<template>
  <BusinessDashboardPage />
</template>
