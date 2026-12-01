import type { GenreId } from '@shared/config'

export interface CollectiveMember {
  name: string
  instagram?: string
}

export interface Collective {
  slug: string
  name: string
  city: string
  genres: GenreId[]
  short: string
  description: string
  members: CollectiveMember[]
  photo: string
  gallery: string[]
  contacts: { email?: string; telegram?: string; vk?: string }
}
