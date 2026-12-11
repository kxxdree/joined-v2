<script setup lang="ts">
import { cityName } from '@entities/city'
import { useCollectiveCatalog } from '@entities/collective'
import { useSession } from '@entities/session'
import { isEmail } from '@shared/lib'
import { UiEditorField, UiIcon } from '@shared/ui'

const route = useRoute()
const { getCollective } = useCollectiveCatalog()
const { user } = useSession()
const collective = computed(() => typeof route.query.collective === 'string' ? getCollective(route.query.collective) : undefined)
const title = computed(() => collective.value ? 'Получить доступ' : 'Добавить объединение')
const returnPath = computed(() => collective.value ? `/collectives/${collective.value.slug}` : '/collectives')
const form = reactive({ name: '', city: '', email: user.value?.email ?? '' })
const details = ref('')
const error = ref('')
const formElement = useTemplateRef<HTMLFormElement>('formElement')
const confirmation = useTemplateRef<HTMLElement>('confirmation')
const contact = 'hello@joined.ru'
const mailto = computed(() => `mailto:${contact}?subject=${encodeURIComponent(title.value + ' в Joined')}&body=${encodeURIComponent(details.value)}`)

const prepareRequest = async () => {
  const existing = collective.value
  const name = existing?.name ?? form.name
  const city = existing ? cityName(existing.city) : form.city
  if (name.length < 2 || city.length < 2 || !isEmail(form.email)) {
    error.value = 'Проверьте название, город и email для ответа.'
    return
  }
  error.value = ''
  details.value = [
    existing ? 'Здравствуйте! Хочу получить доступ к странице своего объединения.' : 'Здравствуйте! Хочу добавить объединение в Joined.',
    '',
    `Объединение: ${name}`,
    `Город: ${city}`,
    `Email для ответа: ${form.email}`,
    ...(existing ? [`Страница в Joined: /collectives/${existing.slug}`] : []),
  ].join('\r\n')
  await nextTick()
  confirmation.value?.focus()
}

const editRequest = async () => {
  details.value = ''
  await nextTick()
  formElement.value?.querySelector('input')?.focus()
}

useHead(() => ({ title: `${title.value} — Joined` }))
</script>

<template>
  <div class="mx-auto w-full max-w-2xl px-4 pt-8 sm:px-6 sm:pt-14">
    <NuxtLink :to="returnPath" class="mb-4 inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-white">
      <UiIcon name="chevron-left" :size="16" /> {{ collective ? 'К странице объединения' : 'Все объединения' }}
    </NuxtLink>
    <section class="card glass-neutral p-5 sm:p-8">
      <h1 class="h-display text-2xl sm:text-4xl">{{ title }}</h1>
      <p v-if="collective" class="mt-3 text-sm text-soft">{{ collective.name }} · {{ cityName(collective.city) }}</p>
      <form v-if="!details" ref="formElement" class="mt-6 grid gap-4 [&_input]:max-sm:text-base" @submit.prevent="prepareRequest">
        <template v-if="!collective">
          <UiEditorField label="Название объединения" required>
            <input v-model.trim="form.name" class="field" autocomplete="organization" required minlength="2" maxlength="120">
          </UiEditorField>
          <UiEditorField label="Город" required>
            <input v-model.trim="form.city" class="field" autocomplete="address-level2" required minlength="2" maxlength="80">
          </UiEditorField>
        </template>
        <UiEditorField label="Email для ответа" required>
          <input v-model.trim="form.email" type="email" class="field" autocomplete="email" required maxlength="254">
        </UiEditorField>
        <p v-if="error" role="alert" class="glass-error px-3 py-2.5 text-sm">{{ error }}</p>
        <button type="submit" class="btn-primary min-h-11 text-ink">Подготовить заявку</button>
      </form>

      <div v-else class="mt-6 grid gap-4">
        <h2 ref="confirmation" tabindex="-1" class="text-lg font-semibold">Письмо готово к отправке</h2>
        <p class="text-sm text-soft">Откройте и отправьте письмо или скопируйте его текст и отправьте на {{ contact }}.</p>
        <textarea :value="details" aria-label="Текст заявки" class="field min-h-40 resize-y max-sm:text-base" readonly />
        <a :href="mailto" class="btn-primary min-h-11 text-ink">Открыть письмо</a>
        <button type="button" class="btn-ghost min-h-11" @click="editRequest">Изменить данные</button>
      </div>
    </section>
  </div>
</template>
