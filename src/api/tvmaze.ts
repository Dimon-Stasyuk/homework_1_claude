export const SHOWS_URL = 'https://api.tvmaze.com/shows?page=0'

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

export async function fetchShows(
  signal?: AbortSignal,
  timeoutMs: number = FETCH_TIMEOUT_MS,
): Promise<TvmazeShow[]> {
  const timeoutSignal = AbortSignal.timeout(timeoutMs)
  const requestSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal

  try {
    const response = await fetch(SHOWS_URL, { signal: requestSignal })
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const data: unknown = await response.json()
    if (!Array.isArray(data)) {
      throw new Error('Unexpected response format: expected an array of shows')
    }
    return data as TvmazeShow[]
  } catch (error) {
    if (timeoutSignal.aborted && !signal?.aborted) {
      throw new Error(`Request timed out after ${timeoutMs} ms`, { cause: error })
    }
    throw error
  }
}
