import { useState } from 'react'
import type { ShowCardData } from '../lib/show'
import styles from './ShowCard.module.css'

interface ShowCardProps {
  show: ShowCardData
}

export function ShowCard({ show }: ShowCardProps) {
  const [imageFailed, setImageFailed] = useState(false)
  const hasPoster = show.posterUrl !== null && !imageFailed

  return (
    <article className={styles.card}>
      <div className={styles.posterFrame}>
        {hasPoster ? (
          <img
            className={styles.poster}
            src={show.posterUrl ?? undefined}
            alt=""
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className={styles.posterPlaceholder}>Немає постера</div>
        )}
      </div>
      <div className={styles.body}>
        <h2 className={styles.title} title={show.name}>
          {show.name}
        </h2>
        <div className={styles.meta}>
          <span className={styles.year}>{show.year ?? 'Рік невідомий'}</span>
          {show.rating === null ? (
            <span className={styles.noRating}>Немає рейтингу</span>
          ) : (
            <span className={styles.rating}>★ {show.rating.toFixed(1)}</span>
          )}
        </div>
      </div>
    </article>
  )
}
