import { pickCast, pickCreators } from '../lib/show'

export const SHOWS_URL = 'https://api.tvmaze.com/shows?page=0'

export const SEARCH_URL = 'https://api.tvmaze.com/search/shows'

/** How long to wait for the whole response (headers and body). */
export const FETCH_TIMEOUT_MS = 10_000

/** Only the fields of a TVmaze show that the catalog uses. */
export interface TvmazeShow {
  id: number
  name: string
  premiered: string | null
  rating: { average: number | null }
  image: { medium: string; original: string } | null
  genres: string[]
  /** HTML, for example `<p>A <b>show</b> about…</p>`. */
  summary: string | null
}

/** One item of the /search/shows response. */
interface TvmazeSearchResult {
  score: number
  show: TvmazeShow
}

/** One item of the embedded `cast` list. */
export interface TvmazeCastMember {
  person: { name: string }
}

/** One item of the embedded `crew` list. */
export interface TvmazeCrewMember {
  type: string
  person: { name: string }
}

/** Who made a show and who plays in it, as names. */
export interface ShowCredits {
  creators: string[]
  cast: string[]
}

export function searchShowsUrl(query: string): string {
  return `${SEARCH_URL}?q=${encodeURIComponent(query)}`
}

export function showCreditsUrl(id: number): string {
  return `https://api.tvmaze.com/shows/${id}?embed[]=cast&embed[]=crew`
}

async function requestJson(
  url: string,
  signal: AbortSignal | undefined,
  timeoutMs: number,
): Promise<unknown> {
  const timeoutSignal = AbortSignal.timeout(timeoutMs)
  const requestSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal

  try {
    const response = await fetch(url, { signal: requestSignal })
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }
    return await response.json()
  } catch (error) {
    if (timeoutSignal.aborted && !signal?.aborted) {
      throw new Error(`Request timed out after ${timeoutMs} ms`, { cause: error })
    }
    throw error
  }
}

export async function fetchShows(
  signal?: AbortSignal,
  timeoutMs: number = FETCH_TIMEOUT_MS,
): Promise<TvmazeShow[]> {
  const data = await requestJson(SHOWS_URL, signal, timeoutMs)
  if (!Array.isArray(data)) {
    throw new Error('Unexpected response format: expected an array of shows')
  }
  return data as TvmazeShow[]
}

export async function searchShows(
  query: string,
  signal?: AbortSignal,
  timeoutMs: number = FETCH_TIMEOUT_MS,
): Promise<TvmazeShow[]> {
  const data = await requestJson(searchShowsUrl(query), signal, timeoutMs)
  if (!Array.isArray(data)) {
    throw new Error('Unexpected response format: expected an array of search results')
  }
  return (data as TvmazeSearchResult[]).map((result) => result.show)
}

export async function fetchShowCredits(
  id: number,
  signal?: AbortSignal,
  timeoutMs: number = FETCH_TIMEOUT_MS,
): Promise<ShowCredits> {
  const data = await requestJson(showCreditsUrl(id), signal, timeoutMs)
  const embedded = (data as { _embedded?: { cast?: unknown; crew?: unknown } } | null)?._embedded
  if (!Array.isArray(embedded?.cast) || !Array.isArray(embedded?.crew)) {
    throw new Error('Unexpected response format: expected embedded cast and crew')
  }
  return {
    creators: pickCreators(embedded.crew as TvmazeCrewMember[]),
    cast: pickCast(embedded.cast as TvmazeCastMember[]),
  }
}
