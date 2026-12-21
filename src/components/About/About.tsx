import { formatEuro, initials, pluralize } from '../../domain/format'
import type { Scholarship } from '../../domain/types'
import { useReveal } from '../../hooks/useReveal'
import styles from './About.module.css'

export function About({ scholarship: s }: { scholarship: Scholarship }) {
  const ref = useReveal<HTMLElement>()
  const { money } = s

  return (
    <section className={`container ${styles.about}`} ref={ref} data-reveal aria-labelledby="about-title">
      <div className={styles.intro}>
        <div className={styles.photoRing}>
          {s.photo ? (
            <img className={styles.photo} src={s.photo} alt={`${s.programmeName} programme`} loading="lazy" />
          ) : (
            <span className={styles.photo} aria-hidden="true">{initials(s.programmeName)}</span>
          )}
        </div>
        <div className={styles.text}>
          <h2 id="about-title" className={styles.heading}>About the apprenticeship</h2>
          {s.about.map((p) => (
            <p key={p} className={styles.body}>{p}</p>
          ))}
        </div>
      </div>

      <div className={styles.cards}>
        <article className={`${styles.card} ${styles.value}`}>
          <h3 className={styles.label}>Scholarship value</h3>
          <p className={styles.big}>{formatEuro(money.totalValue)}</p>
          <dl className={styles.breakdown}>
            <div><dt>Tuition covered</dt><dd>{formatEuro(money.tuition)}</dd></div>
            <div><dt>Remaining</dt><dd>{formatEuro(money.remaining)}</dd></div>
            <div className={styles.wide}>
              <dt>Living stipend</dt>
              <dd>{formatEuro(money.stipendPerYear)} ({formatEuro(money.stipendPerMonth)}/month)</dd>
            </div>
          </dl>
        </article>

        <article className={styles.card}>
          <h3 className={styles.label}>Study commitment</h3>
          <p className={styles.mid}>{pluralize(s.study.hoursPerDay, 'hour')} / day</p>
          <p className={styles.small}>{s.study.text}</p>
        </article>

        <article className={styles.card}>
          <h3 className={styles.label}>Work commitment</h3>
          <p className={styles.mid}>{pluralize(s.internship.hoursPerDay, 'hour')} / day</p>
          <p className={styles.small}>{s.internship.text}</p>
        </article>

        <p className={styles.divider}><span>GRADUATION</span></p>

        <article className={`${styles.card} ${styles.graduation}`}>
          <h3 className={styles.label}>A {s.degree.name} degree</h3>
          <p className={styles.mid}>{pluralize(s.durationYears, 'Year')} / Full-Time</p>
          <p className={styles.small}>
            {pluralize(s.degree.courses, 'course')} and {s.degree.credits} credits, completed alongside your
            internship at {s.company.name}.
          </p>
        </article>
      </div>
    </section>
  )
}
