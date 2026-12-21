import { addYears, formatDate, pluralize } from '../../domain/format'
import type { ActionStatus, Scholarship } from '../../domain/types'
import { useTimeLeft } from '../../hooks/useTimeLeft'
import { Button } from '../Button/Button'
import styles from './Hero.module.css'

export interface HeroProps {
  scholarship: Scholarship
  applyStatus: ActionStatus
  onApply(): void
}

function RotatingBadge({ text }: { text: string }) {
  const ring = `${text.toUpperCase()} · `.repeat(2)
  return (
    <svg className={styles.badge} viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <path id="ring" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" />
      </defs>
      <text className={styles.ringText}>
        <textPath href="#ring" textLength="500">{ring}</textPath>
      </text>
    </svg>
  )
}

function Countdown({ target }: { target: Date }) {
  const t = useTimeLeft(target)
  const parts: Array<[number, string]> = [[t.days, 'Day'], [t.hours, 'Hrs'], [t.minutes, 'Min'], [t.seconds, 'Sec']]
  return (
    <div className={styles.box}>
      <p className={styles.boxLabel}>{t.expired ? 'Applications closed' : 'Application closes in'}</p>
      <p className={styles.countdown} role="timer" aria-live="off">
        {parts.map(([n, unit], i) => (
          <span key={unit}>
            {i > 0 && <span className={styles.colon}> : </span>}
            {n} {unit}
          </span>
        ))}
      </p>
    </div>
  )
}

export function Hero({ scholarship: s, applyStatus, onApply }: HeroProps) {
  const endDate = addYears(s.startDate, s.durationYears)
  return (
    <section id="top" className={`container ${styles.hero}`}>
      <div className={styles.copy}>
        <div className={styles.titleWrap}>
          <h1 className={styles.title}>{s.name}</h1>
          <RotatingBadge text={s.programmeName} />
        </div>
        <p className={styles.tagline}>{s.tagline}</p>
        {s.description.map((p) => (
          <p key={p} className={styles.body}>{p}</p>
        ))}
        {s.position && (
          <p className={styles.position}>
            <strong>Position:</strong> {s.position}
          </p>
        )}
        <Button status={applyStatus} onClick={onApply} loadingLabel="Sending…" successLabel="Application started">
          Apply Now
        </Button>
      </div>

      <div className={styles.side}>
        <div className={styles.powered}>
          {s.company.logo && <img src={s.company.logo} alt="" className={styles.logo} />}
          <p>
            <span className={styles.poweredBy}>Powered by:</span>
            <span className={styles.company}>{s.company.name}</span>
          </p>
        </div>
        <Countdown target={s.applicationEndDate} />
        <div className={styles.box}>
          <dl className={styles.facts}>
            <div><dt>Location</dt><dd>{s.location}</dd></div>
            <div><dt>Duration</dt><dd>{pluralize(s.durationYears, 'Year')} Full-Time</dd></div>
            <div><dt>Start date</dt><dd>{formatDate(s.startDate)}</dd></div>
            <div><dt>End date</dt><dd>{formatDate(endDate)}</dd></div>
          </dl>
        </div>
        <div className={styles.lattice} aria-hidden="true" />
      </div>
    </section>
  )
}
