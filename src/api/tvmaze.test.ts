import { describe, expect, it, vi } from 'vitest'
import { fetchShows } from './tvmaze'

/** A fetch that never answers and rejects only when its signal aborts. */
function stubHangingFetch() {
  const fetchMock = vi.fn(
    (_url: string, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(init.signal?.reason))
      }),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('fetchShows', () => {
  it('rejects with a timeout error when the request hangs', async () => {
    stubHangingFetch()

    await expect(fetchShows(undefined, 20)).rejects.toThrow('Request timed out after 20 ms')
  })

  it('does not report a caller abort as a timeout', async () => {
    stubHangingFetch()
    const controller = new AbortController()

    const request = fetchShows(controller.signal, 10_000)
    controller.abort()

    await expect(request).rejects.not.toThrow(/timed out/)
    await expect(request).rejects.toHaveProperty('name', 'AbortError')
  })

  it('rejects when the response is not an array', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ error: 'rate limited' }), { status: 200 })),
    )

    await expect(fetchShows()).rejects.toThrow('Unexpected response format')
  })
})
