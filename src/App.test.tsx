import { render, screen } from '@testing-library/react'
import App from './App'
import { useScholarshipStore } from './store/useScholarshipStore'

describe('App', () => {
  afterEach(() => useScholarshipStore.setState(useScholarshipStore.getInitialState(), true))

  it('renders the scholarship page', async () => {
    render(<App />)
    expect(await screen.findByRole('heading', { level: 1, name: 'Data Science Apprenticeship' })).toBeInTheDocument()
  })
})
