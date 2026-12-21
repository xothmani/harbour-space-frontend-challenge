import { initials } from '../../domain/format'
import type { Testimonial } from '../../domain/types'
import styles from './TestimonialCard.module.css'

function LinkedInMark() {
  return (
    <svg viewBox="0 0 24 24" className={styles.in} aria-hidden="true">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4V21H3zM9.75 9.75h3.8v1.6h.06c.53-1 1.82-2.05 3.75-2.05 4 0 4.74 2.6 4.74 6V21h-4v-4.9c0-1.17-.02-2.67-1.63-2.67-1.63 0-1.88 1.27-1.88 2.58V21h-4z" />
    </svg>
  )
}

export function TestimonialCard({ testimonial: t }: { testimonial: Testimonial }) {
  return (
    <figure className={styles.card}>
      <header className={styles.header}>
        {t.photo ? (
          <img className={styles.avatar} src={t.photo} alt="" draggable={false} loading="lazy" />
        ) : (
          <span className={styles.avatar} aria-hidden="true">{initials(t.name)}</span>
        )}
        <div className={styles.who}>
          <figcaption className={styles.name}>{t.name}</figcaption>
          <p className={styles.role}>{t.role}</p>
        </div>
        {t.linkedinUrl ? (
          <a className={styles.link} href={t.linkedinUrl} aria-label={`${t.name} on LinkedIn`} target="_blank" rel="noreferrer">
            <LinkedInMark />
          </a>
        ) : (
          <span className={styles.link}><LinkedInMark /></span>
        )}
      </header>

      <blockquote className={styles.quote}>{t.quote}</blockquote>

      <p className={styles.meta}>
        <span>Education</span>
        <span aria-hidden="true">·</span>
        <span>{t.education}</span>
      </p>
    </figure>
  )
}
