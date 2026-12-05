import { useEffect, useState } from 'react'
import { fetchShowCredits, type ShowCredits } from '../api/tvmaze'

export type ShowCreditsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; credits: ShowCredits }

/** A finished request, stored with the show it answers. */
interface CreditsResult {
  id: number
  state: Exclude<ShowCreditsState, { status: 'loading' }>
}

export function useShowCredits(id: number): ShowCreditsState {
  const [result, setResult] = useState<CreditsResult | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    fetchShowCredits(id, controller.signal)
      .then((credits) => {
        if (controller.signal.aborted) return
        setResult({ id, state: { status: 'success', credits } })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        const message = error instanceof Error ? error.message : String(error)
        setResult({ id, state: { status: 'error', message } })
      })

    return () => controller.abort()
  }, [id])

  // A stored result for another show means the request for this one is still running.
  if (result?.id !== id) return { status: 'loading' }
  return result.state
}
