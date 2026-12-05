import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getInitialTheme, THEME_STORAGE_KEY } from './theme'

function stubSystemTheme(dark: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({ matches: dark && query === '(prefers-color-scheme: dark)' })),
  )
}

describe('getInitialTheme', () => {
  beforeEach(() => {
    localStorage.clear()
    delete document.documentElement.dataset.theme
  })

  afterEach(() => {
    delete document.documentElement.dataset.theme
  })

  it('prefers the theme already set on the document', () => {
    document.documentElement.dataset.theme = 'dark'
    localStorage.setItem(THEME_STORAGE_KEY, 'light')
    stubSystemTheme(false)

    expect(getInitialTheme()).toBe('dark')
  })

  it('uses the saved theme over the system theme', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'light')
    stubSystemTheme(true)

    expect(getInitialTheme()).toBe('light')
  })

  it('falls back to the system theme', () => {
    stubSystemTheme(true)
    expect(getInitialTheme()).toBe('dark')

    stubSystemTheme(false)
    expect(getInitialTheme()).toBe('light')
  })

  it('ignores an invalid saved value and an invalid document value', () => {
    document.documentElement.dataset.theme = 'blue'
    localStorage.setItem(THEME_STORAGE_KEY, 'sepia')
    stubSystemTheme(true)

    expect(getInitialTheme()).toBe('dark')
  })

  it('uses the light theme when matchMedia is missing', () => {
    expect(getInitialTheme()).toBe('light')
  })
})
