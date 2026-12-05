import { useState } from 'react'
import { EmptyMessage } from './components/EmptyMessage'
import { ErrorMessage } from './components/ErrorMessage'
import { Loader } from './components/Loader'
import { SearchBox } from './components/SearchBox'
import { ShowGrid } from './components/ShowGrid'
import { ThemeToggle } from './components/ThemeToggle'
import { useShowSearch } from './hooks/useShowSearch'
import { useShows } from './hooks/useShows'
import { useTheme } from './hooks/useTheme'
import { formatShowCount } from './lib/plural'
import styles from './App.module.css'

function App() {
  const [query, setQuery] = useState('')
  const [theme, setTheme] = useTheme()
  const catalog = useShows()
  const search = useShowSearch(query)
  const state = search.status === 'idle' ? catalog : search
  const hasShows = state.status === 'success' && state.shows.length > 0

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.heading}>Каталог серіалів</h1>
          {hasShows && <p className={styles.subtitle}>{formatShowCount(state.shows.length)}</p>}
        </div>
        <ThemeToggle theme={theme} onChange={setTheme} />
      </header>
      <SearchBox value={query} onChange={setQuery} />
      {state.status === 'loading' && <Loader />}
      {state.status === 'error' && <ErrorMessage details={state.message} />}
      {state.status === 'success' &&
        (hasShows ? <ShowGrid shows={state.shows} /> : <EmptyMessage />)}
    </main>
  )
}

export default App
