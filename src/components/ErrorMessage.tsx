import styles from './ErrorMessage.module.css'

interface ErrorMessageProps {
  details: string
}

export function ErrorMessage({ details }: ErrorMessageProps) {
  return (
    <div className={styles.error} role="alert">
      <p className={styles.title}>Не вдалося завантажити серіали.</p>
      <p className={styles.details}>Деталі: {details}</p>
    </div>
  )
}
