import styles from './SearchBox.module.css'

interface SearchBoxProps {
  value: string
  onChange: (value: string) => void
}

export function SearchBox({ value, onChange }: SearchBoxProps) {
  return (
    <input
      className={styles.input}
      type="search"
      aria-label="Пошук за назвою серіалу"
      placeholder="Пошук за назвою…"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  )
}
