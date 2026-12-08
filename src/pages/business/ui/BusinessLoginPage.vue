<script setup lang="ts">
import { LoginForm } from '@features/auth'
import BusinessAuthShell from './BusinessAuthShell.vue'
</script>

<template>
  <BusinessAuthShell
    title="Вход для заведений"
    description="Войдите, чтобы редактировать страницу своего заведения."
    action-to="/business/register"
    action-label="Регистрация"
  >
    <LoginForm venue-only />
    <p class="mt-4 text-sm leading-relaxed text-muted">Для демовхода используйте email, начинающийся с bar, и пароль от шести символов.</p>
  </BusinessAuthShell>
</template>
