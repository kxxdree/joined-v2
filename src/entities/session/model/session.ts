import { usePersisted } from '@shared/lib'
import { isVenueManager } from './access'
import { demoProfileId } from './profile'

export type Role = 'user' | 'venue' | 'artist' | 'admin'

export interface User {
  id?: string
  name: string
  email: string
  phone?: string
  role: Role
  venueSlug?: string
}

/** Демо-сессия: пользователь хранится в cookie, без бэкенда */
export const useSession = () => {
  const user = usePersisted<User | null>('joined_user', () => null, 60 * 60 * 24 * 30)
  const router = useRouter()
  const profileId = computed(() => user.value ? user.value.id || demoProfileId(user.value.email) : undefined)

  const login = (payload: { email: string; name?: string; role?: Role; venueSlug?: string }) => {
    const role = payload.role ?? 'user'
    user.value = {
      id: demoProfileId(payload.email),
      email: payload.email,
      name: payload.name || payload.email.split('@')[0] || 'Гость',
      role,
      // Демо-привязка. С бэкендом venueSlug должен приходить из авторизованной сессии.
      ...(isVenueManager(role) ? { venueSlug: payload.venueSlug ?? 'red-velvet' } : {}),
    }
  }

  const logout = async () => {
    // Сначала даём редактору проверить несохранённые изменения.
    if (router.currentRoute.value.path !== '/' && await router.push('/')) return
    user.value = null
  }

  /** Требует вход: если пользователя нет - уводит на логин и возвращает false */
  const requireAuth = () => {
    if (user.value) return true
    router.push({ path: '/login', query: { redirect: router.currentRoute.value.fullPath } })
    return false
  }

  return { user, profileId, login, logout, requireAuth }
}
