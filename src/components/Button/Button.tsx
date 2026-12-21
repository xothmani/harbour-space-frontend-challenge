import type { ButtonHTMLAttributes } from 'react'
import type { ActionStatus } from '../../domain/types'
import styles from './Button.module.css'

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  children: string
  variant?: 'primary' | 'ghost'
  status?: ActionStatus
  loadingLabel?: string
  successLabel?: string
}

export function Button({
  children,
  variant = 'primary',
  status = 'idle',
  loadingLabel = 'Sending…',
  successLabel = 'Done',
  disabled,
  className,
  ...rest
}: ButtonProps) {
  const busy = status === 'loading'
  const done = status === 'success'
  const label = busy ? loadingLabel : done ? successLabel : children

  return (
    <button
      type="button"
      {...rest}
      className={[styles.button, styles[variant], className].filter(Boolean).join(' ')}
      data-status={status}
      disabled={disabled || busy || done}
      aria-busy={busy}
    >
      <span className={styles.icon} aria-hidden="true">
        {busy && <span className={styles.spinner} />}
        {done && (
          <svg viewBox="0 0 24 24" className={styles.check}>
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        )}
      </span>
      <span className={styles.label} aria-live="polite">
        {label}
      </span>
      {!busy && !done && (
        <svg className={styles.arrow} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      )}
    </button>
  )
}
