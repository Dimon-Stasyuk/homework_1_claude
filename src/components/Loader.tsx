import styles from './Loader.module.css'

export function Loader() {
  return (
    <div className={styles.loader} role="status">
      <span className={styles.spinner} aria-hidden="true" />
      Завантаження…
    </div>
  )
}
