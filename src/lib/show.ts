import type { TvmazeShow } from '../api/tvmaze'

export interface ShowCardData {
  id: number
  name: string
  year: string | null
  rating: number | null
  posterUrl: string | null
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
