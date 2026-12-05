import styles from './ErrorMessage.module.css'

interface ErrorMessageProps {
  details: string
  title?: string
}

export function ErrorMessage({ details, title = 'Не вдалося завантажити серіали.' }: ErrorMessageProps) {
  return (
    <div className={styles.error} role="alert">
      <p className={styles.title}>{title}</p>
      <p className={styles.details}>Деталі: {details}</p>
    </div>
  )
}
