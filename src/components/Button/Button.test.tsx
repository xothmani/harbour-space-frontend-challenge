import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from './Button'

describe('Button', () => {
  it('renders its label and fires onClick', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Apply Now</Button>)
    await userEvent.click(screen.getByRole('button', { name: 'Apply Now' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('shows the loading label, is busy and blocks clicks while loading', async () => {
    const onClick = vi.fn()
    render(<Button status="loading" loadingLabel="Sending…" onClick={onClick}>Apply Now</Button>)
    const button = screen.getByRole('button', { name: 'Sending…' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    await userEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('shows the success label and stays disabled', () => {
    render(<Button status="success" successLabel="Application started">Apply Now</Button>)
    expect(screen.getByRole('button', { name: 'Application started' })).toBeDisabled()
  })

  it('stays enabled in the error state so the user can retry', () => {
    render(<Button status="error">Try again</Button>)
    expect(screen.getByRole('button', { name: 'Try again' })).toBeEnabled()
  })
})
