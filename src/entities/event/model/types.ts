import type { GenreId } from '@shared/config'

type TicketTypeId = 'standard' | 'vip' | 'table'

interface TicketType {
  id: TicketTypeId
  name: string
  desc: string
  price: number
  left: number
}

export interface EventItem {
  id: string
  title: string
  venue: string
  /** Объединения, участвующие в событии; место проведения хранится отдельно. */
  collectives?: string[]
  artists: string[]
  genres: GenreId[]
  date: string
  time: string
  description: string
  photo: string
  posters?: string[]
  tickets: TicketType[]
}
