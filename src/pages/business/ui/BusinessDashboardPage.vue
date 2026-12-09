<script setup lang="ts">
import { canManageVenue, useSession } from '@entities/session'
import { useVenueCatalog, venueDashboardPath } from '@entities/venue'
import { useVenueWorkspace, VenueEditor } from '@features/manage-venue'

const { user } = useSession()
const { getVenue } = useVenueCatalog()
const { isReady } = useVenueWorkspace()
const route = useRoute()
const assignment = computed(() => user.value?.venueSlug)
const requestedSlug = computed(() => typeof route.params.slug === 'string' ? route.params.slug : undefined)
const editorSlug = ref<string>()

const replaceSlug = (slug: string) =>
  navigateTo({ path: venueDashboardPath(slug), query: route.query, hash: route.hash }, { replace: true })

// Изменённые адреса восстанавливаются из хранилища браузера после гидратации.
watch([isReady, requestedSlug, assignment], ([ready, requested, assigned]) => {
  if (!ready) return

  const activeSlug = assigned ? getVenue(assigned)?.slug ?? assigned : undefined
  if (requested && (!assigned || !canManageVenue(user.value, assigned) || (requested !== assigned && requested !== activeSlug))) {
    editorSlug.value = undefined
    showError(createError({ statusCode: 403, message: 'Доступно управление только своим заведением' }))
    return
  }

  editorSlug.value = assigned
  if (activeSlug && requested !== activeSlug) return replaceSlug(activeSlug)
}, { immediate: true })

useHead({ title: 'Кабинет заведения - Joined' })
</script>

<template>
  <VenueEditor v-if="editorSlug" :key="editorSlug" :slug="editorSlug" @slug-changed="replaceSlug" />
  <div v-else class="container-x py-10 sm:py-14">
    <div v-if="assignment" class="card p-8" role="status">Загружаем ваши данные…</div>
    <div v-else class="card p-8">
      <h1 class="text-2xl">Заведение не привязано к аккаунту</h1>
      <p class="mt-3 text-muted">Войдите заново. Если заведение по-прежнему недоступно, обратитесь в поддержку.</p>
    </div>
  </div>
</template>
