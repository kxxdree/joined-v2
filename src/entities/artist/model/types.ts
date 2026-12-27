import type { GenreId } from '@shared/config'

interface Member {
  name: string
  role: string
}

interface Track {
  title: string
  album: string
  year: number
  duration: string
}

export interface Artist {
  slug: string
  name: string
  city: string
  genres: GenreId[]
  short: string
  bio: string
  founded: number
  followers: number
  photo: string
  socials?: { instagram?: string; telegram?: string }
  members: Member[]
  tracks: Track[]
  videos: { title: string; photo: string; duration: string }[]
}
