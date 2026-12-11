<script setup lang="ts">
import { isVenueManager, type Role, useSession } from '@entities/session'
import { isEmail } from '@shared/lib'

const props = defineProps<{ venueOnly?: boolean }>()
const route = useRoute()
const { login } = useSession()
const form = reactive({ email: '', password: '' })
const error = ref('')
const submitting = ref(false)

const navigateAfterLogin = () => {
  const redirect = route.query.redirect
  const localTarget =
    typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//') && !/[\\\u0000-\u001f\u007f]/.test(redirect)
  if (localTarget) return navigateTo(redirect)
  return navigateTo(props.venueOnly ? '/business/dashboard' : '/')
}

const submit = async () => {
  if (submitting.value) return
  if (!isEmail(form.email)) return (error.value = 'Введите корректный email')
  if (form.password.length < 6) return (error.value = 'Пароль - минимум 6 символов')
  // демо: роль угадываем по началу email
  const role: Role = form.email.startsWith('admin') ? 'admin' : form.email.startsWith('bar') ? 'venue' : form.email.startsWith('band') ? 'artist' : 'user'
  if (props.venueOnly && !isVenueManager(role)) return (error.value = 'Неверное имя пользователя или пароль')
  error.value = ''
  submitting.value = true
  try {
    login({ email: form.email, role })
    await navigateAfterLogin()
  } catch {
    error.value = 'Не удалось открыть страницу после входа. Попробуйте ещё раз.'
  } finally {
    submitting.value = false
  }
}

</script>

<template>
  <div>
    <form class="grid gap-2.5" novalidate @submit.prevent="submit">
      <input v-model="form.email" type="email" autocomplete="email" class="field" placeholder="Email" aria-label="Email">
      <input v-model="form.password" type="password" autocomplete="current-password" class="field" placeholder="Пароль" aria-label="Пароль">
      <p v-if="error" role="alert" class="glass-error px-3 py-2.5 text-sm">{{ error }}</p>
      <button class="btn-primary mt-4 h-12" type="submit" :disabled="submitting" :aria-busy="submitting">Войти</button>
    </form>

  </div>
</template>
