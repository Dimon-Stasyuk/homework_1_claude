import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { SHOWS_URL, searchShowsUrl, type TvmazeShow } from './api/tvmaze'
import { THEME_STORAGE_KEY } from './lib/theme'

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

function stubFetch(impl: (url: string) => Promise<Response>) {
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

  describe('search', () => {
    const catalog = Array.from({ length: 20 }, (_, i) => makeShow(i + 1))

    /** Answers the catalog URL with 20 shows and every search URL with `search()`. */
    function stubCatalogAndSearch(search: () => Promise<Response>) {
      return stubFetch(async (url: string) => (url === SHOWS_URL ? jsonResponse(catalog) : search()))
    }

    function typeQuery(value: string) {
      fireEvent.change(screen.getByRole('searchbox', { name: 'Пошук за назвою серіалу' }), {
        target: { value },
      })
    }

    it('shows only results with the query in the name', async () => {
      const fetchMock = stubCatalogAndSearch(async () =>
        jsonResponse([
          { score: 0.9, show: makeShow(101, { name: 'Gilmore Girls' }) },
          { score: 0.8, show: makeShow(102, { name: 'Girls' }) },
          { score: 0.5, show: makeShow(103, { name: 'Gils Family' }) },
        ]),
      )
      render(<App />)
      await screen.findAllByRole('article')

      typeQuery('girls')

      expect(await screen.findByText('Gilmore Girls')).toBeInTheDocument()
      expect(screen.getAllByRole('article')).toHaveLength(2)
      expect(screen.getByText('Girls')).toBeInTheDocument()
      expect(screen.queryByText('Gils Family')).not.toBeInTheDocument()
      expect(screen.getByText('2 серіали')).toBeInTheDocument()
      expect(fetchMock).toHaveBeenCalledWith(searchShowsUrl('girls'), expect.anything())
    })

    it('shows "nothing found" instead of cards and the count', async () => {
      stubCatalogAndSearch(async () => jsonResponse([]))
      render(<App />)
      await screen.findAllByRole('article')

      typeQuery('qwertyzxc')

      expect(await screen.findByText('Нічого не знайдено')).toBeInTheDocument()
      expect(screen.queryAllByRole('article')).toHaveLength(0)
      expect(screen.queryByText(/^\d+ серіал/)).not.toBeInTheDocument()
    })

    it('shows the initial catalog again when the field is cleared', async () => {
      const fetchMock = stubCatalogAndSearch(async () => jsonResponse([]))
      render(<App />)
      await screen.findAllByRole('article')
      typeQuery('qwertyzxc')
      await screen.findByText('Нічого не знайдено')

      typeQuery('')

      expect(screen.getAllByRole('article')).toHaveLength(20)
      expect(screen.getByText('20 серіалів')).toBeInTheDocument()
      expect(screen.queryByText('Нічого не знайдено')).not.toBeInTheDocument()
      expect(fetchMock.mock.calls.filter(([url]) => url === SHOWS_URL)).toHaveLength(1)
    })

    it('shows the loader while the search is pending', async () => {
      stubCatalogAndSearch(() => new Promise<Response>(() => {}))
      render(<App />)
      await screen.findAllByRole('article')

      typeQuery('girls')

      expect(screen.getByRole('status')).toHaveTextContent('Завантаження…')
      expect(screen.queryAllByRole('article')).toHaveLength(0)
    })

    it('shows the loader, not the old result, when the same query is typed again', async () => {
      let searchCalls = 0
      stubCatalogAndSearch(() => {
        searchCalls += 1
        return searchCalls === 1
          ? Promise.reject(new TypeError('Failed to fetch'))
          : new Promise<Response>(() => {})
      })
      render(<App />)
      await screen.findAllByRole('article')
      typeQuery('girls')
      await screen.findByRole('alert')
      typeQuery('')

      typeQuery('girls')

      expect(screen.getByRole('status')).toHaveTextContent('Завантаження…')
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('shows an error message when the search fails', async () => {
      stubCatalogAndSearch(() => Promise.reject(new TypeError('Failed to fetch')))
      render(<App />)
      await screen.findAllByRole('article')

      typeQuery('girls')

      const alert = await screen.findByRole('alert')
      expect(alert).toHaveTextContent('Не вдалося завантажити серіали.')
      expect(alert).toHaveTextContent('Failed to fetch')
      expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })
  })

  describe('theme', () => {
    beforeEach(() => {
      localStorage.clear()
      delete document.documentElement.dataset.theme
      stubFetch(() => new Promise<Response>(() => {}))
    })

    function themeButton(name: string) {
      return screen.getByRole('button', { name })
    }

    it('starts with the light theme when nothing is saved and the system theme is unknown', () => {
      render(<App />)

      expect(screen.getByRole('group', { name: 'Тема' })).toBeInTheDocument()
      expect(themeButton('Світла')).toHaveAttribute('aria-pressed', 'true')
      expect(themeButton('Темна')).toHaveAttribute('aria-pressed', 'false')
      expect(document.documentElement.dataset.theme).toBe('light')
      expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull()
    })

    it('switches to the dark theme and saves the choice', () => {
      render(<App />)

      fireEvent.click(themeButton('Темна'))

      expect(document.documentElement.dataset.theme).toBe('dark')
      expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
      expect(themeButton('Темна')).toHaveAttribute('aria-pressed', 'true')
      expect(themeButton('Світла')).toHaveAttribute('aria-pressed', 'false')
    })

    it('restores the saved dark theme on load', () => {
      localStorage.setItem(THEME_STORAGE_KEY, 'dark')

      render(<App />)

      expect(document.documentElement.dataset.theme).toBe('dark')
      expect(themeButton('Темна')).toHaveAttribute('aria-pressed', 'true')
    })
  })
})
