import type { Role, User } from './session'

export const isVenueManager = (role: Role) => role === 'venue' || role === 'admin'

export const canManageVenue = (user: User | null, slug: string) =>
  !!user && isVenueManager(user.role) && !!user.venueSlug && user.venueSlug === slug && slug !== 'new'

// Демо-доступ для существующей роли artist (вход с email, начинающимся на band).
export const managedCollectiveSlug = (user: User | null) => user?.role === 'artist' ? 'signal' : undefined
