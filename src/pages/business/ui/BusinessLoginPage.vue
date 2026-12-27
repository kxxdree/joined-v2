<script setup lang="ts">
import { LoginForm } from '@features/auth'
import BusinessAuthShell from './BusinessAuthShell.vue'
</script>

<template>
  <BusinessAuthShell
    title="Вход для заведений"
    description=""
    action-to="/business/register"
    action-label="Регистрация"
  >
    <LoginForm venue-only />
  </BusinessAuthShell>
</template>
