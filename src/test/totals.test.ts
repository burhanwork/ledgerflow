import { describe, test, expect } from 'vitest'
import { invoiceTotal, subtotal, taxAmount, formatCurrency } from '../data/totals'
import { invoices } from '../data/mock'

describe('invoice totals', () => {
  test('sums line items into a subtotal', () => {
    const items = [
      { description: 'A', amount: 2400 },
      { description: 'B', amount: 1800 },
      { description: 'C', amount: 600 },
    ]

    expect(subtotal(items)).toBe(4800)
  })

  test('applies the tax rate on top of the subtotal', () => {
    const items = [{ description: 'A', amount: 1000 }]

    expect(taxAmount(items, 0.1)).toBe(100)
  })

  test('computes INV-0142 total from its line items', () => {
    const invoice = invoices.find((inv) => inv.id === 'INV-0142')!

    expect(invoiceTotal(invoice)).toBe(4800)
  })

  test('formats amounts with a thousands separator', () => {
    expect(formatCurrency(4800)).toBe('$4,800')
  })
})
