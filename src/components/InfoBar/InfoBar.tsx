import { formatDate, pluralize } from '../../domain/format'
import type { Scholarship } from '../../domain/types'
import { useTimeLeft } from '../../hooks/useTimeLeft'
import styles from './InfoBar.module.css'

export function InfoBar({ scholarship: s }: { scholarship: Scholarship }) {
  const left = useTimeLeft(s.applicationEndDate)
  const items = [
    { label: s.company.name, value: s.position || s.programmeName, strong: true },
    { label: 'Location', value: s.location },
    { label: 'Duration', value: `${pluralize(s.durationYears, 'Year')} Full-Time` },
    { label: 'Start date', value: formatDate(s.startDate) },
    { label: 'Application deadline', value: formatDate(s.applicationEndDate) },
    {
      label: 'Application closes in',
      value: left.expired ? 'Closed' : `${left.days} Day : ${left.hours} Hrs : ${left.minutes} Min`,
    },
  ]
  return (
    <aside className={styles.bar} aria-label="Key facts">
      <dl className={`container ${styles.list}`}>
        {items.map((item) => (
          <div key={item.label} className={styles.item}>
            <dt className={item.strong ? styles.strong : styles.label}>{item.label}</dt>
            <dd className={styles.value}>{item.value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  )
}
