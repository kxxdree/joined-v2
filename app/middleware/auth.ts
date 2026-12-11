import { canManageVenue, managedCollectiveSlug, type Role, useSession, userProfilePath } from '@entities/session'
import { useVenueCatalog, venueDashboardPath } from '@entities/venue'

/**
 * Защита маршрутов. На странице: definePageMeta({ middleware: 'auth', roles: ['admin'] })
 */
export default defineNuxtRouteMiddleware((to) => {
  const { user, profileId } = useSession()
  const legacyVenue = to.name === 'partner-slug'
  const legacyDashboard = legacyVenue || to.name === 'partner'
  const businessDashboard = to.name === 'business-dashboard'

  if (!user.value) {
    const path = businessDashboard || legacyDashboard ? '/business/login' : '/login'
    return navigateTo({ path, query: { redirect: to.fullPath } })
  }

  const roles = to.meta.roles as Role[] | undefined
  if (roles?.length && !roles.includes(user.value.role)) {
    return abortNavigation(createError({ statusCode: 403, message: 'Недостаточно прав для просмотра этой страницы' }))
  }

  if (to.name === 'collective-editor' && to.params.slug !== managedCollectiveSlug(user.value)) {
    return abortNavigation(createError({ statusCode: 403, message: 'Доступно управление только своим объединением' }))
  }

  if (to.name === 'profile') {
    if (!to.params.id && profileId.value) {
      return navigateTo({ path: userProfilePath(profileId.value), query: to.query, hash: to.hash }, { replace: true })
    }
    if (to.params.id !== profileId.value) {
      return abortNavigation(createError({ statusCode: 403, message: 'Доступен только ваш профиль' }))
    }
  }

  if (legacyVenue && !canManageVenue(user.value, String(to.params.slug))) {
    return abortNavigation(createError({ statusCode: 403, message: 'Доступно управление только своим заведением' }))
  }

  if (legacyDashboard || (businessDashboard && !to.params.slug)) {
    const assignment = user.value.venueSlug
    if (assignment && canManageVenue(user.value, assignment)) {
      const { getVenue } = useVenueCatalog()
      const slug = getVenue(assignment)?.slug ?? assignment
      return navigateTo({ path: venueDashboardPath(slug), query: to.query, hash: to.hash }, { replace: true })
    }
    if (legacyDashboard) return navigateTo(venueDashboardPath(), { replace: true })
  }
})
