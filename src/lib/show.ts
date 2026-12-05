import type { TvmazeShow } from '../api/tvmaze'

export interface ShowCardData {
  id: number
  name: string
  year: string | null
  rating: number | null
  posterUrl: string | null
}

/** Case-insensitive substring match; spaces around the query are ignored. */
export function nameContains(name: string, query: string): boolean {
  return name.toLowerCase().includes(query.trim().toLowerCase())
}

export function toShowCard(show: TvmazeShow): ShowCardData {
  return {
    id: show.id,
    name: show.name,
    year: show.premiered ? show.premiered.slice(0, 4) : null,
    rating: show.rating?.average ?? null,
    posterUrl: show.image?.medium ?? null,
  }
}
