import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useShowCredits } from '../hooks/useShowCredits'
import type { ShowCardData } from '../lib/show'
import { ErrorMessage } from './ErrorMessage'
import { Loader } from './Loader'
import styles from './ShowDetailsModal.module.css'

/** Keep in sync with the animation durations in ShowDetailsModal.module.css. */
export const MODAL_ANIMATION_MS = 200

const FOCUSABLE =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'

function prefersReducedMotion(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

interface ShowDetailsModalProps {
  show: ShowCardData
  /** Called after the closing animation; the parent then removes the modal. */
  onClose: () => void
  /**
   * The element that opened the modal; it gets focus back on close. Needed because a click
   * does not focus a button in Safari and in Firefox on macOS.
   */
  returnFocusTo?: HTMLElement | null
}

export function ShowDetailsModal({ show, onClose, returnFocusTo = null }: ShowDetailsModalProps) {
  const credits = useShowCredits(show.id)
  const [closing, setClosing] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  /** Whether the last mouse press started on the backdrop itself. */
  const pressStartedOnOverlay = useRef(false)
  const titleId = useId()

  const posterUrl = show.posterLargeUrl ?? show.posterUrl
  const hasPoster = posterUrl !== null && !imageFailed

  // Lock the page scroll, focus the close button, and give focus back to the card on close.
  useEffect(() => {
    const previouslyFocused = returnFocusTo ?? document.activeElement
    const { body, documentElement } = document
    const previousOverflow = body.style.overflow
    const previousPaddingRight = body.style.paddingRight
    // Without the scrollbar the page would shift right; pad it by the scrollbar width.
    const scrollbarWidth = window.innerWidth - documentElement.clientWidth
    body.style.overflow = 'hidden'
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`
    closeButtonRef.current?.focus()

    return () => {
      body.style.overflow = previousOverflow
      body.style.paddingRight = previousPaddingRight
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus()
    }
  }, [returnFocusTo])

  // Esc closes the modal; Tab keeps focus inside it.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        setClosing(true)
        return
      }
      if (event.key !== 'Tab' || !panelRef.current) return

      const focusable = [...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)]
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement
      const outside = !panelRef.current.contains(active)
      if (event.shiftKey && (active === first || outside)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (active === last || outside)) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Let the closing animation play, then remove the modal.
  useEffect(() => {
    if (!closing) return
    const timer = setTimeout(onClose, prefersReducedMotion() ? 0 : MODAL_ANIMATION_MS)
    return () => clearTimeout(timer)
  }, [closing, onClose])

  function handleOverlayMouseDown(event: MouseEvent<HTMLDivElement>) {
    pressStartedOnOverlay.current = event.target === event.currentTarget
  }

  function handleOverlayClick(event: MouseEvent<HTMLDivElement>) {
    // Close only when both the press and the release were on the dark backdrop. A text selection
    // that starts in the panel and ends over the backdrop also fires a click on the backdrop.
    const startedOnOverlay = pressStartedOnOverlay.current
    pressStartedOnOverlay.current = false
    if (startedOnOverlay && event.target === event.currentTarget) setClosing(true)
  }

  let creditRows: ReactNode
  if (credits.status === 'success') {
    const { creators, cast } = credits.credits
    creditRows = (
      <>
        <Row label="Автор" value={creators.join(', ')} missing="Автор невідомий" />
        <Row label="В ролях" value={cast.join(', ')} missing="Немає інформації про акторів" />
      </>
    )
  } else if (credits.status === 'loading') {
    // The same two rows as after loading, each one line high, so the panel does not jump.
    creditRows = (
      <>
        <div className={styles.row}>
          <dt className={styles.label}>Автор</dt>
          <dd className={styles.value}>
            <Loader inline />
          </dd>
        </div>
        <div className={styles.row}>
          <dt className={styles.label}>В ролях</dt>
          <dd className={styles.value}>
            <span className={styles.skeleton} aria-hidden="true" />
          </dd>
        </div>
      </>
    )
  } else {
    creditRows = (
      <div className={styles.row}>
        <dt className={styles.label}>Автор і актори</dt>
        <dd className={styles.value}>
          <ErrorMessage
            title="Не вдалося завантажити авторів і акторів."
            details={credits.message}
          />
        </dd>
      </div>
    )
  }

  return createPortal(
    <div
      className={`${styles.overlay} ${closing ? styles.closing : ''}`}
      onMouseDown={handleOverlayMouseDown}
      onClick={handleOverlayClick}
    >
      <div
        ref={panelRef}
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <button
          ref={closeButtonRef}
          type="button"
          className={styles.closeButton}
          aria-label="Закрити"
          onClick={() => setClosing(true)}
        >
          {/* An SVG, not the "×" character: a font glyph sits off the centre of its line box. */}
          <svg
            className={styles.closeIcon}
            viewBox="0 0 14 14"
            width="14"
            height="14"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M1 1L13 13M13 1L1 13" />
          </svg>
        </button>
        <div className={styles.posterFrame}>
          {hasPoster ? (
            <img
              className={styles.poster}
              src={posterUrl ?? undefined}
              alt=""
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className={styles.posterPlaceholder}>Немає постера</div>
          )}
        </div>
        <div className={styles.info}>
          <h2 id={titleId} className={styles.title}>
            {show.name}
          </h2>
          <dl className={styles.list}>
            <Row label="Жанри" value={show.genres.join(', ')} missing="Жанри не вказані" />
            <Row label="Рік прем'єри" value={show.year} missing="Рік невідомий" />
            {creditRows}
            <Row label="Опис" value={show.summary} missing="Опис відсутній" />
          </dl>
        </div>
      </div>
    </div>,
    document.body,
  )
}

interface RowProps {
  label: string
  value: string | null
  /** Shown instead of an empty value. */
  missing: string
}

function Row({ label, value, missing }: RowProps) {
  return (
    <div className={styles.row}>
      <dt className={styles.label}>{label}</dt>
      {value ? (
        <dd className={styles.value}>{value}</dd>
      ) : (
        <dd className={`${styles.value} ${styles.missing}`}>{missing}</dd>
      )}
    </div>
  )
}
