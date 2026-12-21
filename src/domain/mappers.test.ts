import fixture from '../mock/scholarship.json'
import { InvalidResponseError, parseApiDate, toScholarship } from './mappers'

describe('parseApiDate', () => {
  it('treats zone-less API timestamps as UTC', () => {
    expect(parseApiDate('2020-11-30 00:00:00').toISOString()).toBe('2020-11-30T00:00:00.000Z')
  })
  it('throws on garbage', () => {
    expect(() => parseApiDate('nope')).toThrow(InvalidResponseError)
  })
})

describe('toScholarship', () => {
  const s = toScholarship(fixture)

  it('maps identity and copy', () => {
    expect(s.name).toBe('Data Science Apprenticeship')
    expect(s.slug).toBe('data-science-apprenticeship-zeptolab')
    expect(s.location).toBe('Barcelona')
    expect(s.description[0]).toMatch(/Zeptolab/)
    expect(s.tagline).toMatch(/data science/i)
  })

  it('maps the money block', () => {
    expect(s.money).toEqual({
      totalValue: 34900,
      tuition: 22900,
      remaining: 0,
      stipendPerMonth: 1000,
      stipendPerYear: 12000,
    })
  })

  it('maps commitments and degree', () => {
    expect(s.study.hoursPerDay).toBe(3)
    expect(s.internship.hoursPerDay).toBe(4)
    expect(s.degree).toEqual({ name: 'Masters', courses: 15, credits: 90 })
  })

  it('maps the company logo', () => {
    expect(s.company).toMatchObject({ name: 'Zeptolab' })
    expect(s.company.logo).toMatch(/^https:/)
  })

  it('falls back to the Figma testimonial copy because the API list is empty', () => {
    expect((fixture as { testimonials: unknown[] }).testimonials).toHaveLength(0)
    expect(s.testimonials).toHaveLength(3)
    expect(s.testimonials[0]).toMatchObject({ name: 'Irene Pereyra', education: 'B.A. Visual Design' })
    expect(new Set(s.testimonials.map((t) => t.id)).size).toBe(3)
  })

  it('flattens FAQ answers to paragraphs and gives each item a stable id', () => {
    expect(s.faqs).toHaveLength(10)
    expect(new Set(s.faqs.map((f) => f.id)).size).toBe(10)
    expect(s.faqs[0].answer.every((p) => typeof p === 'string')).toBe(true)
    expect(s.faqCategories).toEqual(['Application process', 'Programme conditions', 'Apprenticeship conditions'])
  })

  it('leaves an empty position empty instead of inventing one', () => {
    expect(s.position).toBe('')
  })

  it.each([
    ['null', null],
    ['no scholarship', {}],
    ['missing name', { slug: 'x', scholarship: { faqs: {}, company: {}, program: {} } }],
  ])('rejects %s', (_label, input) => {
    expect(() => toScholarship(input)).toThrow(InvalidResponseError)
  })

  it('rejects an invalid date', () => {
    const bad = structuredClone(fixture) as typeof fixture
    bad.scholarship.application_end_date = 'soon'
    expect(() => toScholarship(bad)).toThrow(InvalidResponseError)
  })
})
