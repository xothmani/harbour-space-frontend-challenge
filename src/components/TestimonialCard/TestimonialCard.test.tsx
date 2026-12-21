import { render, screen } from '@testing-library/react'
import type { Testimonial } from '../../domain/types'
import { TestimonialCard } from './TestimonialCard'

const base: Testimonial = {
  id: 't1',
  name: 'Irene Pereyra',
  role: 'Interaction Design Fellow ’19',
  quote: 'This Fellowship was a turning point in my career.',
  education: 'B.A. Visual Design',
  photo: null,
  linkedinUrl: null,
}

describe('TestimonialCard', () => {
  it('shows the person, quote and education', () => {
    render(<TestimonialCard testimonial={base} />)
    expect(screen.getByText('Irene Pereyra')).toBeInTheDocument()
    expect(screen.getByText('Interaction Design Fellow ’19')).toBeInTheDocument()
    expect(screen.getByText('This Fellowship was a turning point in my career.')).toBeInTheDocument()
    expect(screen.getByText('B.A. Visual Design')).toBeInTheDocument()
  })

  it('falls back to initials when there is no photo', () => {
    render(<TestimonialCard testimonial={base} />)
    expect(screen.getByText('IP')).toBeInTheDocument()
  })

  it('shows the photo when provided', () => {
    const { container } = render(<TestimonialCard testimonial={{ ...base, photo: 'https://x.test/a.png' }} />)
    expect(container.querySelector('img')).toHaveAttribute('src', 'https://x.test/a.png')
    expect(screen.queryByText('IP')).not.toBeInTheDocument()
  })

  it('links to LinkedIn only when a URL exists', () => {
    const { rerender } = render(<TestimonialCard testimonial={base} />)
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    rerender(<TestimonialCard testimonial={{ ...base, linkedinUrl: 'https://linkedin.com/in/irene' }} />)
    expect(screen.getByRole('link', { name: 'Irene Pereyra on LinkedIn' })).toHaveAttribute('href', 'https://linkedin.com/in/irene')
  })
})
