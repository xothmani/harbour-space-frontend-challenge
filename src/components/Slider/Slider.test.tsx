import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { Slider } from './Slider'

const items = ['One', 'Two', 'Three', 'Four']

function Harness({ initial = 0 }: { initial?: number }) {
  const [index, setIndex] = useState(initial)
  return (
    <Slider label="Demo" items={items} index={index} onChange={setIndex} getKey={(s) => s} renderItem={(s) => <span>{s}</span>} />
  )
}

const viewport = () => screen.getByRole('region', { name: 'Demo' }).querySelector<HTMLElement>('[tabindex="0"]')!
const drag = (el: HTMLElement, from: number, to: number) => {
  fireEvent.pointerDown(el, { clientX: from, pointerId: 1 })
  fireEvent.pointerMove(el, { clientX: to, pointerId: 1 })
  fireEvent.pointerUp(el, { clientX: to, pointerId: 1 })
}

describe('Slider', () => {
  it('exposes carousel semantics and one slide per item', () => {
    render(<Harness />)
    expect(screen.getByRole('region', { name: 'Demo' })).toHaveAttribute('aria-roledescription', 'carousel')
    expect(screen.getAllByRole('listitem')).toHaveLength(4)
    expect(screen.getByText(/1 \/ 4/)).toBeInTheDocument()
  })

  it('moves with next/prev and disables them at the edges', async () => {
    render(<Harness />)
    const prev = screen.getByRole('button', { name: 'Previous slide' })
    const next = screen.getByRole('button', { name: 'Next slide' })
    expect(prev).toBeDisabled()
    await userEvent.click(next)
    expect(screen.getByText(/2 \/ 4/)).toBeInTheDocument()
    await userEvent.click(next)
    await userEvent.click(next)
    expect(next).toBeDisabled()
    expect(screen.getByText(/4 \/ 4/)).toBeInTheDocument()
  })

  it('supports keyboard navigation', async () => {
    render(<Harness />)
    viewport().focus()
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    expect(screen.getByText(/3 \/ 4/)).toBeInTheDocument()
    await userEvent.keyboard('{End}')
    expect(screen.getByText(/4 \/ 4/)).toBeInTheDocument()
    await userEvent.keyboard('{Home}')
    expect(screen.getByText(/1 \/ 4/)).toBeInTheDocument()
  })

  it('advances on a long drag, goes back on the reverse drag, and ignores a short one', () => {
    render(<Harness />)
    drag(viewport(), 100, 90)
    expect(screen.getByText(/1 \/ 4/)).toBeInTheDocument()
    drag(viewport(), 300, 100)
    expect(screen.getByText(/2 \/ 4/)).toBeInTheDocument()
    drag(viewport(), 100, 300)
    expect(screen.getByText(/1 \/ 4/)).toBeInTheDocument()
  })

  it('applies a live offset while dragging and clears it on release', () => {
    render(<Harness />)
    const track = screen.getByRole('list')
    fireEvent.pointerDown(viewport(), { clientX: 200, pointerId: 1 })
    fireEvent.pointerMove(viewport(), { clientX: 170, pointerId: 1 })
    expect(track.style.getPropertyValue('--drag')).toBe('-30px')
    expect(track).toHaveAttribute('data-dragging', 'true')
    fireEvent.pointerUp(viewport(), { clientX: 170, pointerId: 1 })
    expect(track.style.getPropertyValue('--drag')).toBe('0px')
    expect(track).toHaveAttribute('data-dragging', 'false')
  })

  it('jumps to a neighbouring slide when it is clicked', async () => {
    render(<Harness />)
    await userEvent.click(screen.getByText('Two'))
    expect(screen.getByText(/2 \/ 4/)).toBeInTheDocument()
  })

  it('marks only the active slide as current', () => {
    render(<Harness initial={2} />)
    const current = screen.getAllByRole('listitem').filter((s) => s.getAttribute('aria-current') === 'true')
    expect(current).toHaveLength(1)
    expect(current[0]).toHaveTextContent('Three')
  })

  it('clamps an out-of-range index', () => {
    render(<Slider label="Demo" items={items} index={99} onChange={() => {}} getKey={(s) => s} renderItem={(s) => <span>{s}</span>} />)
    expect(screen.getByText(/4 \/ 4/)).toBeInTheDocument()
  })
})
