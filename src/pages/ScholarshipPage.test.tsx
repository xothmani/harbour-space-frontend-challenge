import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { SCHOLARSHIP_URL, server } from '../test/server'
import { useScholarshipStore } from '../store/useScholarshipStore'
import { ScholarshipPage } from './ScholarshipPage'

describe('ScholarshipPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    useScholarshipStore.setState(useScholarshipStore.getInitialState(), true)
  })

  it('attaches the scroll-reveal observer to every [data-reveal] section once the data has loaded', async () => {
    // jsdom has no IntersectionObserver (the hook then reveals instantly and hides this bug), so stub
    // one like a real browser: sections that are never observed would stay at opacity 0 forever.
    const observed = new Set<Element>()
    class FakeObserver {
      observe(el: Element) {
        observed.add(el)
      }
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return []
      }
    }
    vi.stubGlobal('IntersectionObserver', FakeObserver)

    render(<ScholarshipPage />)
    await screen.findByRole('heading', { level: 1 })

    const sections = document.querySelectorAll('[data-reveal]')
    expect(sections.length).toBeGreaterThanOrEqual(2)
    sections.forEach((el) => expect(observed.has(el)).toBe(true))
    // the labelled carousel lives inside a revealed section
    expect(screen.getByRole('region', { name: 'Student testimonials' }).closest('[data-reveal]')).not.toBeNull()
  })

  it('shows a loading state, then the real content from the API', async () => {
    render(<ScholarshipPage />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading')
    expect(await screen.findByRole('heading', { level: 1, name: 'Data Science Apprenticeship' })).toBeInTheDocument()
    expect(screen.getByText('€34,900')).toBeInTheDocument()
    expect(screen.getAllByText('Irene Pereyra').length).toBeGreaterThan(0)
  })

  it('shows an error with a working retry', async () => {
    server.use(http.get(SCHOLARSHIP_URL, () => HttpResponse.json({}, { status: 503 }), { once: true }))
    render(<ScholarshipPage />)
    expect(await screen.findByRole('alert')).toHaveTextContent('couldn’t load')
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument()
  })

  it('reports applications as closed because the API deadline is in the past', async () => {
    render(<ScholarshipPage />)
    await screen.findByRole('heading', { level: 1 })
    expect(screen.getByText('Applications closed')).toBeInTheDocument()
    expect(screen.getByRole('timer')).toHaveTextContent('0 Day : 0 Hrs : 0 Min : 0 Sec')
  })

  it('moves the testimonial slider', async () => {
    render(<ScholarshipPage />)
    await screen.findByRole('heading', { level: 1 })
    expect(screen.getByText(/1 \/ 3/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Next slide' }))
    expect(screen.getByText(/2 \/ 3/)).toBeInTheDocument()
  })

  it('opens a FAQ answer and filters by category', async () => {
    render(<ScholarshipPage />)
    await screen.findByRole('heading', { level: 1 })
    const faq = screen.getByRole('region', { name: 'Frequently asked questions' })

    const first = within(faq).getAllByRole('button', { expanded: false })[0]
    await userEvent.click(first)
    expect(first).toHaveAttribute('aria-expanded', 'true')

    await userEvent.click(within(faq).getByRole('combobox'))
    await userEvent.click(within(faq).getByRole('option', { name: 'Apprenticeship conditions' }))
    const rows = within(faq).getAllByRole('button')
    expect(rows.length).toBeGreaterThan(0)
    expect(rows.length).toBeLessThan(10)
    rows.forEach((r) => expect(r).toHaveTextContent('Apprenticeship conditions'))
  })

  it('runs the apply flow from the hero button and the header badge together', async () => {
    render(<ScholarshipPage />)
    await screen.findByRole('heading', { level: 1 })
    await userEvent.click(screen.getByRole('button', { name: 'Apply Now' }))
    await waitFor(() => expect(screen.getAllByRole('button', { name: 'Application started' })).toHaveLength(2), {
      timeout: 3000,
    })
    screen.getAllByRole('button', { name: 'Application started' }).forEach((b) => expect(b).toBeDisabled())
  })
})
