import { useCallback, useEffect, useState } from 'react'
import { applyTheme, getInitialTheme, saveTheme, type Theme } from '../lib/theme'

/** Current theme and a setter that applies it and saves it as the user's choice. */
export function useTheme(): [Theme, (theme: Theme) => void] {
  const [theme, setThemeState] = useState(getInitialTheme)

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  const setTheme = useCallback((next: Theme) => {
    saveTheme(next)
    setThemeState(next)
  }, [])

  return [theme, setTheme]
}
