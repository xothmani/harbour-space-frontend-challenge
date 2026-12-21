import type { Testimonial } from './types'

/**
 * The challenge API returns `testimonials: []`, but the Figma slider is built around testimonial
 * cards. Until the API provides real ones, the slider shows the card copy from the Figma frame
 * (the design repeats it across the three visible cards). Replace by filling the API list.
 */
export const FALLBACK_TESTIMONIALS: Testimonial[] = [1, 2, 3].map((n) => ({
  id: `design-testimonial-${n}`,
  name: 'Irene Pereyra',
  role: 'Interaction Design Fellow ’19',
  quote:
    'This Fellowship was a turning point in my career. I wouldn’t be where I am today without the financial support and experienced offered through the program.',
  education: 'B.A. Visual Design',
  photo: null,
  linkedinUrl: null,
}))
