<script setup lang="ts">
import { useSession } from '@entities/session'
import type { Venue } from '@entities/venue'
import { UiModal, UiRussianPhoneInput } from '@shared/ui'
import { useToast } from '@shared/lib'

defineProps<{ venue: Venue; hideTrigger?: boolean }>()
const open = defineModel<boolean>('open', { default: false })

const { user } = useSession()
const { push } = useToast()
const error = ref<'name' | 'phone' | null>(null)
const form = reactive({ name: '', phone: '' })

watch(open, (value) => {
  if (value) {
    form.name = user.value?.name ?? ''
    form.phone = user.value?.phone ?? ''
    error.value = null
  }
}, { immediate: true })

const submit = (event: SubmitEvent) => {
  if (form.name.trim().length < 2) error.value = 'name'
  else if (!/^7\d{10}$/.test(form.phone.replace(/\D/g, ''))) error.value = 'phone'
  else error.value = null

  if (error.value) {
    const field = (event.currentTarget as HTMLFormElement).elements.namedItem(error.value)
    if (field instanceof HTMLInputElement) field.focus()
    return
  }
  open.value = false
  push('Заявка успешно отправлена')
}
</script>

<template>
  <button v-if="!hideTrigger" type="button" class="btn-primary w-full px-5 py-3.5 sm:w-auto" @click="open = true">
    <span>Оставить заявку на бронирование</span>
  </button>

  <UiModal v-model="open" title="Заявка на бронирование" glass>
    <form class="grid gap-5" autocomplete="off" novalidate @input="error = null" @submit.prevent="submit">
      <p class="text-sm font-medium">{{ venue.name }}</p>
      <label>
        <span class="label">Имя</span>
        <input v-model="form.name" name="name" placeholder="Введите имя" class="field text-base" required minlength="2" maxlength="80" :aria-invalid="error === 'name' || undefined" :aria-describedby="error === 'name' ? 'booking-request-error' : undefined">
      </label>
      <label>
        <span class="label">Номер телефона</span>
        <UiRussianPhoneInput v-model="form.phone" name="phone" autocomplete="off" class="field text-base" required :aria-invalid="error === 'phone' || undefined" :aria-describedby="error === 'phone' ? 'booking-request-error' : undefined" />
      </label>
      <p v-if="error" id="booking-request-error" role="alert" class="text-sm text-accent-text">
        {{ error === 'name' ? 'Введите имя (не менее двух символов)' : 'Введите номер телефона' }}
      </p>
      <button type="submit" class="btn-primary w-full py-3.5">Оставить заявку</button>
    </form>
  </UiModal>
</template>
