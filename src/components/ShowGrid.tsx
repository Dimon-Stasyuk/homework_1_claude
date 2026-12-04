import type { ShowCardData } from '../lib/show'
import { ShowCard } from './ShowCard'
import styles from './ShowGrid.module.css'

interface ShowGridProps {
  shows: ShowCardData[]
}

export function ShowGrid({ shows }: ShowGridProps) {
  return (
    <ul className={styles.grid}>
      {shows.map((show) => (
        <li key={show.id} className={styles.item}>
          <ShowCard show={show} />
        </li>
      ))}
    </ul>
  )
}
