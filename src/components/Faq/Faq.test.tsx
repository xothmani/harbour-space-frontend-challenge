import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import type { FaqItem } from '../../domain/types'
import { Faq } from './Faq'

const items: FaqItem[] = [
  { id: 'a', category: 'Process', question: 'How do I apply?', answer: ['Fill the form.', 'Pay the fee.'] },
  { id: 'b', category: 'Process', question: 'When is the deadline?', answer: ['Soon.'] },
  { id: 'c', category: 'Money', question: 'Is it paid?', answer: ['Yes.'] },
]

function Harness() {
  const [open, setOpen] = useState<string | null>(null)
  const [filter, setFilter] = useState('all')
  const visible = filter === 'all' ? items : items.filter((i) => i.category === filter)
  return (
    <Faq
      items={visible}
      categories={['Process', 'Money']}
      filter={filter}
      openId={open}
      onToggle={(id) => setOpen((o) => (o === id ? null : id))}
      onFilter={setFilter}
    />
  )
}

const trigger = (name: string) => screen.getByRole('button', { name: new RegExp(name) })

describe('Faq', () => {
  it('starts with every item collapsed', () => {
    render(<Harness />)
    expect(screen.getAllByRole('button', { expanded: false })).toHaveLength(3)
  })

  it('expands one item at a time and collapses it on a second click', async () => {
    render(<Harness />)
    await userEvent.click(trigger('How do I apply'))
    expect(trigger('How do I apply')).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(trigger('Is it paid'))
    expect(trigger('How do I apply')).toHaveAttribute('aria-expanded', 'false')
    expect(trigger('Is it paid')).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(trigger('Is it paid'))
    expect(trigger('Is it paid')).toHaveAttribute('aria-expanded', 'false')
  })

  it('renders every answer paragraph and links trigger to panel', async () => {
    render(<Harness />)
    await userEvent.click(trigger('How do I apply'))
    expect(screen.getByText('Fill the form.')).toBeInTheDocument()
    expect(screen.getByText('Pay the fee.')).toBeInTheDocument()
    const panel = document.getElementById(trigger('How do I apply').getAttribute('aria-controls')!)!
    expect(panel).toHaveAttribute('aria-hidden', 'false')
  })

  it('filters by category', async () => {
    render(<Harness />)
    await userEvent.click(screen.getByRole('combobox', { name: /filter/i }))
    await userEvent.click(screen.getByRole('option', { name: 'Money' }))
    expect(screen.getAllByRole('button', { name: /Money|Is it paid/ })).toHaveLength(1)
    expect(screen.queryByText('How do I apply?')).not.toBeInTheDocument()
  })

  it('lets the filter be driven from the keyboard and closes on Escape', async () => {
    render(<Harness />)
    const combo = screen.getByRole('combobox', { name: /filter/i })
    expect(combo).toHaveAttribute('aria-expanded', 'false')
    combo.focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(combo).toHaveAttribute('aria-expanded', 'true')
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}')
    expect(combo).toHaveAttribute('aria-expanded', 'false')
    expect(combo).toHaveTextContent('Money')
    await userEvent.keyboard('{ArrowDown}{Escape}')
    expect(combo).toHaveAttribute('aria-expanded', 'false')
  })

  it('closes the filter list when clicking outside', async () => {
    render(<Harness />)
    const combo = screen.getByRole('combobox', { name: /filter/i })
    await userEvent.click(combo)
    expect(screen.getByRole('listbox')).toBeVisible()
    await userEvent.click(document.body)
    expect(combo).toHaveAttribute('aria-expanded', 'false')
  })
})
