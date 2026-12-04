import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from './App'
import { SHOWS_URL, type TvmazeShow } from './api/tvmaze'

function makeShow(id: number, overrides: Partial<TvmazeShow> = {}): TvmazeShow {
  return {
    id,
    name: `Show ${id}`,
    premiered: '2014-01-01',
    rating: { average: 7.2 },
    image: { medium: `https://example.com/${id}.jpg`, original: `https://example.com/${id}-o.jpg` },
    ...overrides,
  }
}

function stubFetch(impl: () => Promise<Response>) {
  const fetchMock = vi.fn(impl)
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('App', () => {
  it('shows the loader while the request is pending', () => {
    stubFetch(() => new Promise<Response>(() => {}))

    render(<App />)

    expect(screen.getByRole('status')).toHaveTextContent('Завантаження…')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('renders exactly 20 cards when the API returns more shows', async () => {
    const shows = Array.from({ length: 25 }, (_, i) => makeShow(i + 1))
    const fetchMock = stubFetch(async () => jsonResponse(shows))

    render(<App />)

    const cards = await screen.findAllByRole('article')
    expect(cards).toHaveLength(20)
    expect(screen.getByText('20 серіалів')).toBeInTheDocument()
    expect(cards[0].querySelector('img')).toHaveAttribute('alt', '')
    expect(fetchMock).toHaveBeenCalledWith(SHOWS_URL, expect.anything())
    expect(screen.getByText('Show 1')).toBeInTheDocument()
    expect(screen.queryByText('Show 21')).not.toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('shows placeholders when poster, rating and premiere are missing', async () => {
    const shows = [makeShow(1, { image: null, rating: { average: null }, premiered: null })]
    stubFetch(async () => jsonResponse(shows))

    render(<App />)

    await screen.findByRole('article')
    expect(screen.getByText('Немає постера')).toBeInTheDocument()
    expect(screen.getByText('Немає рейтингу')).toBeInTheDocument()
    expect(screen.getByText('Рік невідомий')).toBeInTheDocument()
    expect(document.body).not.toHaveTextContent(/undefined|null|NaN/)
    expect(document.querySelector('img')).toBeNull()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('shows an error message when the request fails', async () => {
    stubFetch(() => Promise.reject(new TypeError('Failed to fetch')))

    render(<App />)

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Не вдалося завантажити серіали.')
    expect(alert).toHaveTextContent('Failed to fetch')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('shows a clear error when the API returns something other than an array', async () => {
    stubFetch(async () => jsonResponse({ error: 'rate limited' }))

    render(<App />)

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Unexpected response format')
    expect(alert).not.toHaveTextContent('slice')
  })

  it('shows an error message when the API returns an HTTP error', async () => {
    stubFetch(async () => jsonResponse({ message: 'Server error' }, 500))

    render(<App />)

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('HTTP 500')
    expect(screen.queryAllByRole('article')).toHaveLength(0)
  })
})
