<script setup lang="ts">
import BusinessAuthShell from './BusinessAuthShell.vue'

const contactEmail = 'hello@joined.ru'
const subject = 'Подключить заведение к Joined'
const form = reactive({ venue: '', city: '', email: '' })
const details = ref('')
const error = ref('')
const confirmation = useTemplateRef<HTMLElement>('confirmation')
const venueInput = useTemplateRef<HTMLInputElement>('venueInput')

const mailto = computed(() => `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(details.value)}`)

const prepareRequest = async () => {
  error.value = ''
  if (form.venue.length < 2 || form.city.length < 2) {
    error.value = 'Укажите название заведения и город.'
    return
  }

  details.value = [
    'Здравствуйте! Хочу подключить заведение к Joined.',
    '',
    `Заведение: ${form.venue}`,
    `Город: ${form.city}`,
    `Email для ответа: ${form.email}`,
  ].join('\r\n')

  await nextTick()
  confirmation.value?.focus()
}

const editRequest = async () => {
  details.value = ''
  await nextTick()
  venueInput.value?.focus()
}
</script>

<template>
  <BusinessAuthShell
    title="Подключить заведение"
    description="Заполните данные заведения, чтобы подготовить заявку на подключение к Joined."
    action-to="/business/login"
    action-label="Войти"
  >
    <form v-if="!details" class="grid gap-4" @submit.prevent="prepareRequest">
      <label>
        <span class="label">Название заведения</span>
        <input ref="venueInput" v-model.trim="form.venue" class="field focus-visible:ring-2 focus-visible:ring-sand" name="venue" autocomplete="organization" required minlength="2" maxlength="120" />
      </label>
      <label>
        <span class="label">Город</span>
        <input v-model.trim="form.city" class="field focus-visible:ring-2 focus-visible:ring-sand" name="city" autocomplete="address-level2" required minlength="2" maxlength="80" />
      </label>
      <label>
        <span class="label">Email для ответа</span>
        <input v-model.trim="form.email" class="field focus-visible:ring-2 focus-visible:ring-sand" name="email" type="email" autocomplete="email" required maxlength="254" />
      </label>
      <p v-if="error" role="alert" class="text-sm text-accent-text">{{ error }}</p>
      <button type="submit" class="btn-primary mt-2 min-h-12 text-ink">Подготовить заявку</button>
    </form>

    <div v-else class="grid gap-4">
      <h2 ref="confirmation" tabindex="-1" class="text-xl font-semibold">Письмо готово к отправке</h2>
      <p class="text-sm leading-relaxed text-muted">Откройте письмо в почтовом приложении, проверьте данные и отправьте его. Если приложение не открылось, скопируйте текст и отправьте на <span class="text-soft">{{ contactEmail }}</span>.</p>
      <textarea :value="details" aria-label="Текст заявки" class="field min-h-36 resize-y focus-visible:ring-2 focus-visible:ring-sand" readonly />
      <a :href="mailto" class="btn-primary min-h-12 text-ink">Открыть письмо</a>
      <button type="button" class="btn-ghost min-h-11" @click="editRequest">Изменить данные</button>
    </div>
  </BusinessAuthShell>
</template>
