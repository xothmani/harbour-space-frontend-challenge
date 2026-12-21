export interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
  expired: boolean
}

/** Pure: how long until `target` as of `now`. Clamps to zero once the deadline has passed. */
export function getTimeLeft(target: Date, now: Date): TimeLeft {
  const diff = Math.max(target.getTime() - now.getTime(), 0)
  const totalSeconds = Math.floor(diff / 1000)
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    expired: diff === 0,
  }
}
