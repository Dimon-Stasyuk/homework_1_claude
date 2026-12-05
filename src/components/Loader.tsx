import styles from './Loader.module.css'

interface LoaderProps {
  /** A small left-aligned loader for use inside text, without the page padding. */
  inline?: boolean
}

export function Loader({ inline = false }: LoaderProps) {
  return (
    <div className={inline ? `${styles.loader} ${styles.inline}` : styles.loader} role="status">
      <span className={styles.spinner} aria-hidden="true" />
      Завантаження…
    </div>
  )
}
