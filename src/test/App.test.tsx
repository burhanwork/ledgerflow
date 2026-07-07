import { describe, test, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App'

describe('LedgerFlow app', () => {
  test('filters the invoice list to paid invoices when the Paid chip is tapped', async () => {
    const user = userEvent.setup()
    render(<App />)

    // Overdue invoice is visible under "All".
    expect(screen.getByText('Kilim Hotels')).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'Paid' }))

    expect(screen.queryByText('Kilim Hotels')).not.toBeInTheDocument()
    expect(screen.getByText('Verve Fitness')).toBeInTheDocument()
    expect(screen.getByText('Nova SaaS')).toBeInTheDocument()
  })

  test('opens the invoice detail when a row is tapped', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByText('Atlas Fintech'))

    // Detail screen shows the client email and the computed total.
    expect(screen.getByText('billing@atlasfintech.com')).toBeInTheDocument()
    const total = screen.getByText('Total due').closest('.total-line') as HTMLElement
    expect(within(total).getByText('$4,800')).toBeInTheDocument()
  })
})
