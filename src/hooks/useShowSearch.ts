import { useEffect, useState } from 'react'
import { searchShows } from '../api/tvmaze'
import { nameContains, toShowCard } from '../lib/show'
import type { ShowsState } from './useShows'

export const SEARCH_DEBOUNCE_MS = 300

export type ShowSearchState = { status: 'idle' } | ShowsState

/** A finished search, stored with the query it answers. */
interface SearchResult {
  query: string
  state: Exclude<ShowsState, { status: 'loading' }>
}

export function useShowSearch(query: string): ShowSearchState {
  const trimmed = query.trim()
  const [result, setResult] = useState<SearchResult | null>(null)

  useEffect(() => {
    if (!trimmed) return

    const controller = new AbortController()
    const timer = setTimeout(() => {
      searchShows(trimmed, controller.signal)
        .then((shows) => {
          if (controller.signal.aborted) return
          setResult({
            query: trimmed,
            state: {
              status: 'success',
              shows: shows.filter((show) => nameContains(show.name, trimmed)).map(toShowCard),
            },
          })
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return
          const message = error instanceof Error ? error.message : String(error)
          setResult({ query: trimmed, state: { status: 'error', message } })
        })
    }, SEARCH_DEBOUNCE_MS)

    return () => {
      clearTimeout(timer)
      controller.abort()
      // Forget the answer, so typing the same query again shows the loader, not a stale result.
      setResult(null)
    }
  }, [trimmed])

  if (!trimmed) return { status: 'idle' }
  // A stored result for an older query means the new search is still running.
  if (result?.query !== trimmed) return { status: 'loading' }
  return result.state
}
