import type { ShowCardData } from '../lib/show'
import { ShowCard } from './ShowCard'
import styles from './ShowGrid.module.css'

interface ShowGridProps {
  shows: ShowCardData[]
  onSelect: (show: ShowCardData, trigger: HTMLElement) => void
}

export function ShowGrid({ shows, onSelect }: ShowGridProps) {
  return (
    <ul className={styles.grid}>
      {shows.map((show) => (
        <li key={show.id} className={styles.item}>
          <ShowCard show={show} onSelect={onSelect} />
        </li>
      ))}
    </ul>
  )
}
