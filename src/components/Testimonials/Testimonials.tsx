import type { Testimonial } from '../../domain/types'
import { useReveal } from '../../hooks/useReveal'
import { Slider } from '../Slider/Slider'
import { TestimonialCard } from '../TestimonialCard/TestimonialCard'
import styles from './Testimonials.module.css'

export interface TestimonialsProps {
  testimonials: Testimonial[]
  index: number
  onChange(index: number): void
}

/** Owns its own reveal hook so the observer attaches when the section actually mounts. */
export function Testimonials({ testimonials, index, onChange }: TestimonialsProps) {
  const ref = useReveal<HTMLElement>()
  return (
    <section className={styles.section} ref={ref} data-reveal>
      <div className="container">
        <Slider
          label="Student testimonials"
          items={testimonials}
          index={index}
          onChange={onChange}
          getKey={(t) => t.id}
          renderItem={(testimonial) => <TestimonialCard testimonial={testimonial} />}
        />
      </div>
    </section>
  )
}
