import { ErrorMessage } from './components/ErrorMessage'
import { Loader } from './components/Loader'
import { ShowGrid } from './components/ShowGrid'
import { useShows } from './hooks/useShows'
import { formatShowCount } from './lib/plural'
import styles from './App.module.css'

function App() {
  const state = useShows()

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.heading}>Каталог серіалів</h1>
        {state.status === 'success' && (
          <p className={styles.subtitle}>{formatShowCount(state.shows.length)}</p>
        )}
      </header>
      {state.status === 'loading' && <Loader />}
      {state.status === 'error' && <ErrorMessage details={state.message} />}
      {state.status === 'success' && <ShowGrid shows={state.shows} />}
    </main>
  )
}

export default App
