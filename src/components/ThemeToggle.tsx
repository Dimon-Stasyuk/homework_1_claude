import type { Theme } from '../lib/theme'
import styles from './ThemeToggle.module.css'

interface ThemeToggleProps {
  theme: Theme
  onChange: (theme: Theme) => void
}

const OPTIONS: { value: Theme; icon: string; label: string }[] = [
  { value: 'light', icon: '☀', label: 'Світла' },
  { value: 'dark', icon: '☾', label: 'Темна' },
]

export function ThemeToggle({ theme, onChange }: ThemeToggleProps) {
  return (
    <div className={styles.toggle} role="group" aria-label="Тема">
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          className={styles.button}
          type="button"
          aria-pressed={theme === option.value}
          onClick={() => onChange(option.value)}
        >
          <span aria-hidden="true">{option.icon}</span> {option.label}
        </button>
      ))}
    </div>
  )
}
