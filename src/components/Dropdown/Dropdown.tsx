import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import styles from './Dropdown.module.css'

export interface DropdownOption {
  value: string
  label: string
}

export interface DropdownProps {
  label: string
  options: DropdownOption[]
  value: string
  onChange(value: string): void
}

/**
 * Custom listbox dropdown (the "Filter by" control in the FAQ micro-interaction).
 * Closed it shows the current choice; open it reveals the list with a soft
 * scale/fade, the chevron flips, and the active option is marked.
 */
export function Dropdown({ label, options, value, onChange }: DropdownProps) {
  const uid = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)

  const selectedIndex = Math.max(0, options.findIndex((o) => o.value === value))
  const selected = options[selectedIndex]

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  const openList = () => {
    setActive(selectedIndex)
    setOpen(true)
  }

  const choose = (index: number) => {
    onChange(options[index].value)
    setOpen(false)
    buttonRef.current?.focus()
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const last = options.length - 1
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        if (!open) openList()
        else setActive((i) => Math.min(last, i + 1))
        break
      case 'ArrowUp':
        e.preventDefault()
        if (!open) openList()
        else setActive((i) => Math.max(0, i - 1))
        break
      case 'Home':
        if (open) { e.preventDefault(); setActive(0) }
        break
      case 'End':
        if (open) { e.preventDefault(); setActive(last) }
        break
      case 'Enter':
      case ' ':
        e.preventDefault()
        if (open) choose(active)
        else openList()
        break
      case 'Escape':
        if (open) { e.preventDefault(); setOpen(false) }
        break
      case 'Tab':
        setOpen(false)
        break
    }
  }

  const listId = `${uid}-list`

  return (
    <div className={styles.root} ref={rootRef} data-open={open} onKeyDown={onKeyDown}>
      <span className={styles.caption} id={`${uid}-caption`}>{label}</span>
      <button
        ref={buttonRef}
        type="button"
        className={styles.button}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={`${uid}-caption ${uid}-value`}
        aria-activedescendant={open ? `${uid}-opt-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : openList())}
      >
        <span id={`${uid}-value`} className={styles.value}>{selected?.label}</span>
        <span className={styles.chevron} aria-hidden="true" />
      </button>
      <ul id={listId} role="listbox" aria-labelledby={`${uid}-caption`} className={styles.list} data-open={open} hidden={!open}>
        {options.map((o, i) => (
          <li
            key={o.value}
            id={`${uid}-opt-${i}`}
            role="option"
            aria-selected={o.value === value}
            data-active={open && i === active}
            className={styles.option}
            onPointerEnter={() => setActive(i)}
            onClick={() => choose(i)}
          >
            {o.label}
          </li>
        ))}
      </ul>
    </div>
  )
}
