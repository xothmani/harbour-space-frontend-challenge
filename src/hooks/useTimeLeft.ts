import { useEffect, useState } from 'react'
import { getTimeLeft, type TimeLeft } from '../domain/countdown'

/** Live countdown to `target`. Ticks once a second and stops by itself at the deadline. */
export function useTimeLeft(target: Date, intervalMs = 1000): TimeLeft {
  // Depend on the timestamp, not the Date object: callers often pass a fresh Date every render.
  const targetMs = target.getTime()
  const [left, setLeft] = useState(() => getTimeLeft(new Date(targetMs), new Date()))

  useEffect(() => {
    const update = () => {
      const next = getTimeLeft(new Date(targetMs), new Date())
      setLeft(next)
      return next.expired
    }
    if (update()) return
    const id = setInterval(() => {
      if (update()) clearInterval(id)
    }, intervalMs)
    return () => clearInterval(id)
  }, [targetMs, intervalMs])

  return left
}
