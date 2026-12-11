<script setup lang="ts">
import { CollectiveConnectPage } from '@pages/collective'

const route = useRoute()
</script>

<template>
  <CollectiveConnectPage :key="route.fullPath" />
</template>
