import { useSession } from '@entities/session'
import { usePersisted } from '@shared/lib'

export interface Favorites {
  venues: string[]
  artists: string[]
}

export type FavoriteKind = keyof Favorites
const emptyFavorites = (): Favorites => ({ venues: [], artists: [] })

export const useFavorites = () => {
  const profiles = usePersisted<Record<string, Favorites>>('joined_profile_favs', () => ({}))
  const legacy = usePersisted<Favorites | null>('joined_favs', () => null)
  const { profileId, requireAuth } = useSession()

  const migrateFavorites = (id?: string) => {
    if (!id || !legacy.value) return
    if (!Object.hasOwn(profiles.value, id)) profiles.value = { ...profiles.value, [id]: legacy.value }
    legacy.value = null
  }
  if (import.meta.client) {
    onNuxtReady(() => migrateFavorites(profileId.value))
    watch(profileId, migrateFavorites)
  }

  const favs = computed(() => profileId.value ? profiles.value[profileId.value] ?? emptyFavorites() : emptyFavorites())

  const has = (kind: FavoriteKind, id: string) => favs.value[kind].includes(id)

  const toggle = (kind: FavoriteKind, id: string) => {
    const owner = profileId.value
    if (!requireAuth() || !owner) return
    const favoriteIds = favs.value[kind]
    const shouldAdd = !favoriteIds.includes(id)
    profiles.value = {
      ...profiles.value,
      [owner]: { ...favs.value, [kind]: shouldAdd ? [...favoriteIds, id] : favoriteIds.filter(x => x !== id) },
    }
  }

  return { favs, has, toggle }
}
