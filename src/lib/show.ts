import type { TvmazeCastMember, TvmazeCrewMember, TvmazeShow } from '../api/tvmaze'
import { htmlToText } from './text'

export const CAST_LIMIT = 5

/** Crew types that count as the show's author, in order of preference. */
const CREATOR_TYPES = ['Creator', 'Developer']

export interface ShowCardData {
  id: number
  name: string
  year: string | null
  rating: number | null
  posterUrl: string | null
  /** The large poster for the details window. */
  posterLargeUrl: string | null
  genres: string[]
  /** Plain text, without HTML tags. */
  summary: string | null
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
    posterLargeUrl: show.image?.original ?? null,
    genres: show.genres ?? [],
    summary: htmlToText(show.summary),
  }
}

function uniqueNames(names: (string | undefined)[]): string[] {
  return [...new Set(names.filter((name): name is string => Boolean(name?.trim())))]
}

/** Names of the creators; if there are none, of the developers. */
export function pickCreators(crew: TvmazeCrewMember[]): string[] {
  for (const type of CREATOR_TYPES) {
    const names = uniqueNames(crew.filter((member) => member.type === type).map((m) => m.person?.name))
    if (names.length > 0) return names
  }
  return []
}

/** Names of the first `limit` actors, without repeats. */
export function pickCast(cast: TvmazeCastMember[], limit: number = CAST_LIMIT): string[] {
  return uniqueNames(cast.map((member) => member.person?.name)).slice(0, limit)
}
