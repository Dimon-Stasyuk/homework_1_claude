import { useEffect, useState } from 'react'
import { fetchShows } from '../api/tvmaze'
import { toShowCard, type ShowCardData } from '../lib/show'

export const SHOWS_LIMIT = 20

export type ShowsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; shows: ShowCardData[] }

export function useShows(): ShowsState {
  const [state, setState] = useState<ShowsState>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()

    fetchShows(controller.signal)
      .then((shows) => {
        if (controller.signal.aborted) return
        setState({
          status: 'success',
          shows: shows.slice(0, SHOWS_LIMIT).map(toShowCard),
        })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        const message = error instanceof Error ? error.message : String(error)
        setState({ status: 'error', message })
      })

    return () => controller.abort()
  }, [])

  return state
}
