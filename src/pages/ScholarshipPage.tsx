import { useEffect } from 'react'
import { About } from '../components/About/About'
import { Button } from '../components/Button/Button'
import { Faq } from '../components/Faq/Faq'
import { Hero } from '../components/Hero/Hero'
import { InfoBar } from '../components/InfoBar/InfoBar'
import { SiteHeader } from '../components/SiteHeader/SiteHeader'
import { Testimonials } from '../components/Testimonials/Testimonials'
import { selectVisibleFaqs } from '../store/scholarshipStore'
import { useScholarshipStore } from '../store/useScholarshipStore'
import styles from './ScholarshipPage.module.css'

export function ScholarshipPage() {
  const state = useScholarshipStore()
  const { load, goTo, toggleFaq, setFaqFilter, apply } = useScholarshipStore.getState()
  const { status, scholarship, error, sliderIndex, openFaqId, faqFilter, applyStatus } = state

  useEffect(() => {
    void load()
  }, [load])

  if (status === 'idle' || status === 'loading') {
    return (
      <main className={styles.state} aria-busy="true">
        <div className={styles.skeleton} role="status">
          <span className="sr-only">Loading apprenticeship…</span>
        </div>
      </main>
    )
  }

  if (status === 'error' || !scholarship) {
    return (
      <main className={styles.state}>
        <div role="alert" className={styles.error}>
          <h1>We couldn’t load the apprenticeship</h1>
          <p>{error}</p>
          <Button onClick={() => void load()}>Try again</Button>
        </div>
      </main>
    )
  }

  const onApply = () => void apply()

  return (
    <>
      <SiteHeader programmeName={scholarship.programmeName} applyStatus={applyStatus} onApply={onApply} />
      <main className={styles.main}>
        <Hero scholarship={scholarship} applyStatus={applyStatus} onApply={onApply} />
        <About scholarship={scholarship} />

        <Testimonials testimonials={scholarship.testimonials} index={sliderIndex} onChange={goTo} />

        <Faq
          items={selectVisibleFaqs(state)}
          categories={scholarship.faqCategories}
          filter={faqFilter}
          openId={openFaqId}
          onToggle={toggleFaq}
          onFilter={setFaqFilter}
        />
      </main>
      <InfoBar scholarship={scholarship} />
    </>
  )
}
