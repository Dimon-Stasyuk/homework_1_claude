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
}

/** One item of the /search/shows response. */
interface TvmazeSearchResult {
  score: number
  show: TvmazeShow
}

export function searchShowsUrl(query: string): string {
  return `${SEARCH_URL}?q=${encodeURIComponent(query)}`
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
