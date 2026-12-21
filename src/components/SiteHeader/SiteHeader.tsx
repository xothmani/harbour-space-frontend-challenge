import type { ActionStatus } from '../../domain/types'
import styles from './SiteHeader.module.css'

export interface SiteHeaderProps {
  programmeName: string
  applyStatus: ActionStatus
  onApply(): void
}

export function SiteHeader({ programmeName, applyStatus, onApply }: SiteHeaderProps) {
  const done = applyStatus === 'success'
  const busy = applyStatus === 'loading'
  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <a href="#top" className={styles.brand}>
          <strong>HARBOUR SPACE</strong>
          <span>/{programmeName.toUpperCase()}</span>
        </a>

        <button
          type="button"
          className={styles.badge}
          onClick={onApply}
          disabled={busy || done}
          data-status={applyStatus}
          aria-label={done ? 'Application started' : 'Apply now'}
        >
          {done ? (
            <svg viewBox="0 0 24 24" className={styles.check} aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          ) : (
            <span aria-hidden="true">{busy ? 'SENDING' : <>APPLY<br />NOW</>}</span>
          )}
        </button>

        <a href="#faq" className={styles.menu} aria-label="Jump to FAQ">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" /></svg>
        </a>
      </div>
    </header>
  )
}
