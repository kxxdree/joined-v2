import type { Venue } from '@entities/venue'
import type { GenreId } from '@shared/config'

interface VenueFilterState {
  searchQuery: string
  genres: GenreId[]
}

export const applyVenueFilters = (venues: Venue[], { searchQuery, genres }: VenueFilterState) => {
  const normalizedQuery = searchQuery.trim().toLowerCase()

  return venues
    .filter((venue) => {
      if (genres.length && !genres.some(genre => venue.genres.includes(genre))) return false
      if (!normalizedQuery) return true
      return [venue.name, venue.short, venue.address].some(text => text.toLowerCase().includes(normalizedQuery))
    })
    .sort((first, second) => second.popularity - first.popularity)
}
