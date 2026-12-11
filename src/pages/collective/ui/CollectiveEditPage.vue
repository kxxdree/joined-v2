<script setup lang="ts">
import { cities } from '@entities/city'
import { isCollectiveLink, useCollectiveCatalog, type Collective } from '@entities/collective'
import { managedCollectiveSlug, useSession } from '@entities/session'
import { genres } from '@shared/config'
import { isEmail } from '@shared/lib'
import { UiAutosizeTextarea, UiEditorField, UiEditorMedia, UiIcon, UiPills } from '@shared/ui'

const route = useRoute()
const { user } = useSession()
const { getCollective, ready, storageError, save } = useCollectiveCatalog()
const form = ref<Collective>()
const saved = ref('')
const error = ref('')
const pendingUploads = ref(0)
const errorBox = useTemplateRef<HTMLElement>('errorBox')
provide('editor-upload-count', pendingUploads)

const dirty = computed(() => !!form.value && JSON.stringify(form.value) !== saved.value)
watch(ready, (loaded) => {
  if (!loaded || !import.meta.client) return
  const collective = getCollective(String(route.params.slug))
  if (!collective) {
    showError(createError({ statusCode: 404, statusMessage: 'Объединение не найдено' }))
    return
  }
  saved.value = JSON.stringify(collective)
  form.value = JSON.parse(saved.value) as Collective
}, { immediate: true })

const showSaveError = async (message: string) => {
  error.value = message
  await nextTick()
  errorBox.value?.focus()
}

const optional = (value?: string) => value?.trim() || undefined

const saveChanges = async () => {
  const current = form.value
  if (!current || !dirty.value || pendingUploads.value || current.slug !== managedCollectiveSlug(user.value)) return

  const content: Collective = {
    ...current,
    name: current.name.trim(),
    short: current.short.trim(),
    description: current.description.trim(),
    genres: [...current.genres],
    gallery: [...current.gallery],
    members: current.members.map(member => ({ name: member.name.trim(), instagram: optional(member.instagram) })),
    contacts: {
      email: optional(current.contacts.email),
      telegram: optional(current.contacts.telegram),
      vk: optional(current.contacts.vk),
    },
  }

  if (!content.name || !content.short || !content.description || !content.genres.length || !content.photo) {
    return showSaveError('Заполните название и оба описания, выберите жанр и добавьте обложку.')
  }
  if (content.members.some(member => !member.name)) return showSaveError('Укажите имена всех добавленных участников.')
  if (content.contacts.email && !isEmail(content.contacts.email)) return showSaveError('Проверьте публичный email.')
  const links = [content.contacts.telegram, content.contacts.vk, ...content.members.map(member => member.instagram)]
  if (links.some(link => link && !isCollectiveLink(link))) return showSaveError('Укажите полные ссылки, начинающиеся с https://.')

  try {
    save(content)
    saved.value = JSON.stringify(content)
    form.value = JSON.parse(saved.value) as Collective
    error.value = ''
  } catch {
    await showSaveError('Не удалось сохранить данные в браузере. Проверьте доступ к хранилищу или уменьшите количество фото.')
  }
}

const beforeUnload = (event: BeforeUnloadEvent) => {
  if (!dirty.value && !pendingUploads.value) return
  event.preventDefault()
  event.returnValue = ''
}

onBeforeRouteLeave(() => {
  if (pendingUploads.value) return window.confirm('Фотографии ещё обрабатываются. Выйти и прервать загрузку?')
  if (dirty.value) return window.confirm('У вас есть несохранённые изменения. Выйти из редактора?')
  return true
})
onMounted(() => window.addEventListener('beforeunload', beforeUnload))
onBeforeUnmount(() => window.removeEventListener('beforeunload', beforeUnload))

useHead({ title: 'Редактор объединения — Joined' })
</script>

<template>
  <div class="mx-auto w-full max-w-[56rem] px-4 pt-8 sm:px-6 sm:pt-12 lg:pt-16">
    <p v-if="!form" class="card glass-neutral p-6 text-soft" role="status">Загружаем данные объединения…</p>
    <template v-else>
      <header class="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
        <div class="min-w-0">
          <p class="mb-2 text-sm text-muted">Редактор объединения</p>
          <h1 class="h-display text-3xl wrap-anywhere sm:text-5xl">{{ form.name }}</h1>
        </div>
        <NuxtLink :to="`/collectives/${form.slug}`" target="_blank" rel="noopener" class="btn-dark btn-dark-solid min-h-11 whitespace-normal">
          Открыть публичную страницу <UiIcon name="arrow-up-right" :size="16" />
          <span class="sr-only">(новая вкладка)</span>
        </NuxtLink>
      </header>
      <p v-if="storageError" class="mb-4 rounded-xl border border-line bg-white/8 p-4 text-sm text-soft" role="alert">
        Не удалось загрузить часть сохранённых данных. Проверьте содержимое карточки перед сохранением.
      </p>

      <form class="card glass-neutral divide-y divide-line max-sm:[&_.field]:text-base" @submit.prevent="saveChanges">
        <section class="grid gap-4 p-4 sm:p-8" aria-labelledby="collective-general">
          <h2 id="collective-general" class="text-xl font-medium">Об объединении</h2>
          <div class="grid gap-4 sm:grid-cols-2">
            <UiEditorField label="Название" required>
              <input v-model="form.name" class="field" required maxlength="120">
            </UiEditorField>
            <UiEditorField label="Город" required>
              <select v-model="form.city" class="field" required>
                <option v-for="city in cities" :key="city.id" :value="city.id">{{ city.name }}</option>
              </select>
            </UiEditorField>
          </div>
          <UiEditorField label="Короткое описание" required>
            <UiAutosizeTextarea v-model="form.short" required maxlength="400" />
          </UiEditorField>
          <UiEditorField label="Подробное описание" required>
            <UiAutosizeTextarea v-model="form.description" required maxlength="4000" />
          </UiEditorField>
          <fieldset class="min-w-0">
            <legend class="mb-2 text-sm font-medium">Музыкальные жанры <span class="text-accent-text" aria-label="обязательное поле">*</span></legend>
            <UiPills v-model="form.genres" :options="genres" multiple :all-label="false" class="mx-0! flex-wrap! px-0! [&_button]:min-h-11" />
          </fieldset>
          <div class="grid gap-4 border-t border-line pt-4 sm:grid-cols-3">
            <UiEditorField label="Публичный email">
              <input v-model="form.contacts.email" type="email" class="field" maxlength="254">
            </UiEditorField>
            <UiEditorField label="Ссылка на Telegram">
              <input v-model="form.contacts.telegram" type="url" class="field" placeholder="https://t.me/…" maxlength="512">
            </UiEditorField>
            <UiEditorField label="Ссылка на ВКонтакте">
              <input v-model="form.contacts.vk" type="url" class="field" placeholder="https://vk.com/…" maxlength="512">
            </UiEditorField>
          </div>
        </section>

        <section class="grid gap-4 p-4 sm:p-8" aria-labelledby="collective-members">
          <h2 id="collective-members" class="text-xl font-medium">Участники</h2>
          <p v-if="!form.members.length" class="text-sm text-muted">Участников пока нет</p>
          <fieldset v-for="(member, index) in form.members" :key="index" :aria-label="member.name.trim() || 'Участник'" class="min-w-0 rounded-xl bg-white/5 p-3 sm:px-4">
            <div class="grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
              <UiEditorField label="Имя" required>
                <input v-model="member.name" class="field" required maxlength="120">
              </UiEditorField>
              <UiEditorField label="Ссылка на Instagram">
                <input v-model="member.instagram" type="url" class="field" placeholder="https://www.instagram.com/…" maxlength="512">
              </UiEditorField>
              <button type="button" class="btn-icon justify-self-end text-accent-text" :aria-label="member.name.trim() ? `Удалить участника ${member.name.trim()}` : 'Удалить участника'" @click="form.members.splice(index, 1)">
                <UiIcon name="trash" :size="16" />
              </button>
            </div>
          </fieldset>
          <button type="button" class="btn-dark min-h-11 justify-self-start" @click="form.members.push({ name: '' })">
            <UiIcon name="plus" :size="16" /> Добавить участника
          </button>
        </section>

        <section class="grid gap-4 p-4 sm:p-8" aria-labelledby="collective-photos">
          <h2 id="collective-photos" class="text-xl font-medium">Фотографии</h2>
          <div>
            <h3 class="mb-2 text-sm font-medium">Обложка <span class="text-accent-text" aria-label="обязательное поле">*</span></h3>
            <UiEditorMedia
              :model-value="form.photo ? [form.photo] : []"
              single
              label="Обложка объединения"
              @update:model-value="form.photo = $event[0] ?? ''"
            />
          </div>
          <div class="border-t border-line pt-4">
            <h3 class="mb-2 text-sm font-medium">Галерея</h3>
            <UiEditorMedia v-model="form.gallery" gallery label="Галерея объединения" />
          </div>
        </section>

        <div class="grid gap-3 p-4 sm:p-8">
          <p v-if="error" ref="errorBox" tabindex="-1" role="alert" class="rounded-xl border border-line bg-white/8 p-3 text-sm text-accent-text">{{ error }}</p>
          <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p role="status" class="text-sm text-muted">{{ pendingUploads ? 'Обрабатываем фотографии…' : dirty ? 'Есть несохранённые изменения' : 'Все изменения сохранены в этом браузере' }}</p>
            <button type="submit" class="btn-primary min-h-11 text-ink" :disabled="!dirty || !!pendingUploads">Сохранить</button>
          </div>
        </div>
      </form>
    </template>
  </div>
</template>
