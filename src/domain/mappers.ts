import type { BlockDto, ScholarshipDto } from '../api/dto'
import { FALLBACK_TESTIMONIALS } from './testimonials'
import type { Scholarship } from './types'

export class InvalidResponseError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'InvalidResponseError'
  }
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null

/** The API sends "2020-11-30 00:00:00" with no zone; treat it as UTC so every client agrees. */
export function parseApiDate(value: string): Date {
  const date = new Date(`${value.replace(' ', 'T')}Z`)
  if (Number.isNaN(date.getTime())) throw new InvalidResponseError(`Invalid date: ${value}`)
  return date
}

const paragraphs = (blocks: BlockDto[] | undefined): string[] =>
  (blocks ?? []).map((b) => b.data).filter((t) => typeof t === 'string' && t.trim().length > 0)

export function toScholarship(raw: unknown): Scholarship {
  if (!isRecord(raw) || !isRecord(raw.scholarship)) {
    throw new InvalidResponseError('Response has no scholarship')
  }
  const { scholarship: s, slug } = raw as unknown as ScholarshipDto
  if (!s.name || !s.faqs || !s.company || !s.program) {
    throw new InvalidResponseError('Scholarship is missing required fields')
  }

  const faqs = (s.faqs.items ?? []).map((item, i) => ({
    id: `faq-${i}`,
    category: item.type,
    question: item.question,
    answer: paragraphs(item.answer),
  }))

  return {
    slug,
    name: s.name,
    tagline: s.program.about ?? '',
    description: paragraphs(s.description),
    about: paragraphs(s.about),
    position: s.position ?? '',
    location: s.location?.name ?? '',
    startDate: parseApiDate(s.scholarship_start_date),
    applicationEndDate: parseApiDate(s.application_end_date),
    durationYears: s.duration,
    money: {
      totalValue: s.total_value,
      tuition: s.tuition,
      remaining: s.remaining,
      stipendPerMonth: s.stipend_per_month,
      stipendPerYear: s.stipend_per_year,
    },
    study: { hoursPerDay: s.study_commitment, text: s.study_commitment_text ?? '' },
    internship: { hoursPerDay: s.internship_commitment, text: s.internship_commitment_text ?? '' },
    degree: { name: s.degree, courses: s.courses, credits: s.credits },
    company: { name: s.company.name, logo: s.company.logo_dark?.src ?? s.company.logo_light?.src ?? null },
    programmeName: s.program.name,
    photo: s.program.photos?.[0]?.src ?? null,
    learning: (s.what_you_will_learn ?? []).map((l) => ({ title: l.title, body: l.data })),
    testimonials: FALLBACK_TESTIMONIALS,
    faqCategories: s.faqs.categories ?? [],
    faqs,
  }
}
