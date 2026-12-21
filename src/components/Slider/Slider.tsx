import { useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import styles from './Slider.module.css'

export interface SliderProps<T> {
  label: string
  items: T[]
  index: number
  onChange(index: number): void
  getKey(item: T): string
  renderItem(item: T, state: { active: boolean; position: number }): ReactNode
}

const SWIPE_THRESHOLD = 60

/**
 * Centered, draggable carousel. The resting position is pure CSS (driven by --index);
 * while dragging, --drag adds a live pixel offset. A "Drag" pill follows the mouse cursor.
 */
export function Slider<T>({ label, items, index, onChange, getKey, renderItem }: SliderProps<T>) {
  const trackRef = useRef<HTMLUListElement>(null)
  const pillRef = useRef<HTMLSpanElement>(null)
  const drag = useRef<{ x: number; id: number } | null>(null)
  const dragged = useRef(false)
  const last = items.length - 1
  const current = Math.min(Math.max(index, 0), last)
  const go = (i: number) => onChange(Math.min(Math.max(i, 0), last))

  const setDrag = (px: number, dragging: boolean) => {
    const track = trackRef.current
    if (!track) return
    track.style.setProperty('--drag', `${px}px`)
    track.dataset.dragging = String(dragging)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const target: Record<string, number> = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: last }
    if (e.key in target) {
      e.preventDefault()
      go(target[e.key])
    }
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: e.clientX, id: e.pointerId }
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && pillRef.current) {
      const box = e.currentTarget.getBoundingClientRect()
      pillRef.current.style.transform = `translate3d(${e.clientX - box.left}px, ${e.clientY - box.top}px, 0)`
    }
    const start = drag.current
    if (start && start.id === e.pointerId) setDrag(e.clientX - start.x, true)
  }

  const finish = (e: PointerEvent<HTMLDivElement>) => {
    const start = drag.current
    drag.current = null
    if (!start || start.id !== e.pointerId) return
    const dx = e.clientX - start.x
    setDrag(0, false)
    if (Math.abs(dx) > 5) {
      dragged.current = true // swallow the click that follows a drag
      setTimeout(() => (dragged.current = false), 0)
    }
    if (Math.abs(dx) >= SWIPE_THRESHOLD) go(current + (dx < 0 ? 1 : -1))
  }

  return (
    <section
      className={styles.slider}
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={onKeyDown}
      style={{ ['--index' as string]: current }}
    >
      <div
        className={styles.viewport}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finish}
        onPointerCancel={finish}
      >
        <ul className={styles.track} ref={trackRef}>
          {items.map((item, i) => (
            <li
              key={getKey(item)}
              className={styles.slide}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${items.length}`}
              aria-current={i === current}
              data-active={i === current}
              onClick={() => !dragged.current && i !== current && go(i)}
            >
              {renderItem(item, { active: i === current, position: i })}
            </li>
          ))}
        </ul>
        <span className={styles.pill} ref={pillRef} aria-hidden="true">
          Drag
        </span>
      </div>

      <div className={styles.controls}>
        <button type="button" className={styles.arrow} onClick={() => go(current - 1)} disabled={current === 0} aria-label="Previous slide">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <p className={styles.status} aria-live="polite">
          <span className="sr-only">Showing slide </span>
          {current + 1} / {items.length}
        </p>
        <button type="button" className={styles.arrow} onClick={() => go(current + 1)} disabled={current === last} aria-label="Next slide">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
    </section>
  )
}
