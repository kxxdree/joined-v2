<script setup lang="ts">
import { useSession } from '@entities/session'
import type { Venue } from '@entities/venue'
import { UiModal, UiRussianPhoneInput } from '@shared/ui'
import { isRussianPhone } from '@shared/lib'

defineProps<{ venue: Venue; hideTrigger?: boolean }>()
const open = defineModel<boolean>('open', { default: false })

const { user } = useSession()
const error = ref('')
const nameInput = ref<HTMLInputElement>()
const form = reactive({ name: '', phone: '' })
const notice = ref('')

const start = () => {
  open.value = true
}

watch(open, async (value) => {
  if (value) {
    form.name = user.value?.name ?? ''
    form.phone = user.value?.phone ?? ''
    error.value = ''
    notice.value = ''
    await nextTick()
    nameInput.value?.focus({ preventScroll: true })
  }
}, { immediate: true })

const submit = () => {
  error.value = ''
  notice.value = ''
  const name = form.name.trim()
  if (name.length < 2) {
    error.value = 'Введите имя - не менее двух символов.'
    nameInput.value?.focus()
    return
  }
  if (!isRussianPhone(form.phone)) {
    error.value = 'Проверьте номер телефона'
    return
  }
  notice.value = 'Данные проверены. Заявка не отправлена: в демоверсии отправка недоступна.'
}
</script>

<template>
  <button v-if="!hideTrigger" type="button" class="btn-primary w-full px-5 py-3.5 sm:w-auto" @click="start">
    <span>Оставить заявку на бронирование</span>
  </button>

  <UiModal v-model="open" title="Заявка на бронирование" glass>
    <form class="grid gap-5" novalidate @input="notice = ''" @submit.prevent="submit">
      <div>
        <p class="mb-2 text-sm font-medium">{{ venue.name }}</p>
        <p id="booking-request-description" class="text-sm leading-relaxed text-soft">В демоверсии можно проверить имя и телефон. Данные не отправляются заведению.</p>
      </div>
      <label>
        <span class="label">Имя</span>
        <input ref="nameInput" v-model="form.name" name="name" autocomplete="name" placeholder="Введите имя" class="field" required minlength="2" maxlength="80" :aria-invalid="!!error || undefined" aria-describedby="booking-request-error">
      </label>
      <label>
        <span class="label">Номер телефона</span>
        <UiRussianPhoneInput v-model="form.phone" name="phone" class="field" required :aria-invalid="!!error || undefined" aria-describedby="booking-request-description booking-request-error" />
      </label>
      <p v-if="error" id="booking-request-error" role="alert" class="text-sm text-accent-text">{{ error }}</p>
      <button type="submit" class="btn-primary w-full py-3.5">Проверить данные</button>
      <p v-if="notice" role="status" class="text-sm text-soft">{{ notice }}</p>
    </form>
  </UiModal>
</template>
