import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App first-release workflow', () => {
  it('generates and selects a local material through the labelled form', async () => {
    const user = userEvent.setup()
    render(<App />)

    const prompt = screen.getByRole('textbox', { name: /AI material composer/i })
    await user.clear(prompt)
    await user.type(prompt, 'soft velvet fabric')
    await user.click(screen.getByRole('button', { name: 'Generate' }))

    expect(screen.getByRole('heading', { name: 'Soft Velvet Fabric' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Soft Velvet Fabric/i })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText(/1 generated this session/i)).toBeInTheDocument()
  })

  it('disables hardware output when the browser exposes no compatible API', () => {
    render(<App />)
    expect(screen.getByRole('checkbox', { name: 'Hardware haptics' })).toBeDisabled()
  })
})
