import { describe, expect, it, vi } from 'vitest'
import { fetchShowCredits, fetchShows, searchShows, showCreditsUrl } from './tvmaze'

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

describe('searchShows', () => {
  it('encodes the query and returns the shows from the results', async () => {
    const show = { id: 1, name: 'Girls', premiered: null, rating: { average: null }, image: null }
    const fetchMock = vi.fn(async () => new Response(JSON.stringify([{ score: 1, show }])))
    vi.stubGlobal('fetch', fetchMock)

    await expect(searchShows('girls & boys')).resolves.toEqual([show])
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.tvmaze.com/search/shows?q=girls%20%26%20boys',
      expect.anything(),
    )
  })

  it('rejects when the response is not an array', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ error: 'x' }))))

    await expect(searchShows('girls')).rejects.toThrow('Unexpected response format')
  })

  it('rejects with a timeout error when the request hangs', async () => {
    stubHangingFetch()

    await expect(searchShows('girls', undefined, 20)).rejects.toThrow('Request timed out after 20 ms')
  })
})

describe('fetchShowCredits', () => {
  it('requests the show with embedded cast and crew and returns the names', async () => {
    const body = {
      id: 1,
      _embedded: {
        cast: Array.from({ length: 7 }, (_, i) => ({ person: { name: `Actor ${i + 1}` } })),
        crew: [
          { type: 'Executive Producer', person: { name: 'Producer' } },
          { type: 'Creator', person: { name: 'Brian K. Vaughan' } },
        ],
      },
    }
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(body)))
    vi.stubGlobal('fetch', fetchMock)

    await expect(fetchShowCredits(1)).resolves.toEqual({
      creators: ['Brian K. Vaughan'],
      cast: ['Actor 1', 'Actor 2', 'Actor 3', 'Actor 4', 'Actor 5'],
    })
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.tvmaze.com/shows/1?embed[]=cast&embed[]=crew',
      expect.anything(),
    )
    expect(showCreditsUrl(1)).toBe('https://api.tvmaze.com/shows/1?embed[]=cast&embed[]=crew')
  })

  it('rejects when the response has no embedded cast and crew', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ id: 1 }))))

    await expect(fetchShowCredits(1)).rejects.toThrow('Unexpected response format')
  })
})
