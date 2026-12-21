export interface Testimonial {
  id: string
  name: string
  role: string
  quote: string
  education: string
  /** Optional photo; the card falls back to initials. */
  photo: string | null
  linkedinUrl: string | null
}

export interface FaqItem {
  id: string
  category: string
  question: string
  answer: string[]
}

export interface Learning {
  title: string
  body: string
}

export interface Scholarship {
  slug: string
  name: string
  tagline: string
  description: string[]
  about: string[]
  position: string
  location: string
  startDate: Date
  applicationEndDate: Date
  durationYears: number
  money: {
    totalValue: number
    tuition: number
    remaining: number
    stipendPerMonth: number
    stipendPerYear: number
  }
  study: { hoursPerDay: number; text: string }
  internship: { hoursPerDay: number; text: string }
  degree: { name: string; courses: number; credits: number }
  company: { name: string; logo: string | null }
  programmeName: string
  photo: string | null
  learning: Learning[]
  testimonials: Testimonial[]
  faqCategories: string[]
  faqs: FaqItem[]
}

export type LoadStatus = 'idle' | 'loading' | 'success' | 'error'
export type ActionStatus = 'idle' | 'loading' | 'success' | 'error'
