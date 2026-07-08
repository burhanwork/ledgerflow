import { describe, test, expect } from 'vitest'
import {
  effectiveStatus,
  invoiceTaxCents,
  invoiceTotalCents,
  isOutstanding,
  lineItemCents,
  subtotalCents,
} from '../data/invoice'
import type { Invoice } from '../data/types'

function makeInvoice(overrides: Partial<Invoice> = {}): Invoice {
  return {
    id: 'inv-test',
    number: 'INV-9001',
    clientId: 'atlas',
    issueDate: '2026-05-01',
    dueDate: '2026-05-15',
    status: 'sent',
    paidDate: null,
    taxRatePct: 0,
    notes: '',
    lineItems: [
      { id: 'l1', description: 'Design', quantity: 2, unitCents: 120000 },
      { id: 'l2', description: 'Hosting', quantity: 1, unitCents: 60000 },
    ],
    ...overrides,
  }
}

describe('invoice totals', () => {
  test('multiplies quantity by unit price for a line', () => {
    expect(lineItemCents({ id: 'l', description: '', quantity: 3, unitCents: 2500 })).toBe(7500)
  })

  test('sums line items into a subtotal in cents', () => {
    expect(subtotalCents(makeInvoice().lineItems)).toBe(300000)
  })

  test('applies the tax rate on top of the subtotal', () => {
    const invoice = makeInvoice({ taxRatePct: 8.5 })
    expect(invoiceTaxCents(invoice)).toBe(25500)
    expect(invoiceTotalCents(invoice)).toBe(325500)
  })

  test('total equals subtotal when there is no tax', () => {
    expect(invoiceTotalCents(makeInvoice())).toBe(300000)
  })
})

describe('effective status', () => {
  test('reports paid regardless of dates', () => {
    const invoice = makeInvoice({ status: 'paid', paidDate: '2026-05-10', dueDate: '2026-01-01' })
    expect(effectiveStatus(invoice, '2026-07-08')).toBe('paid')
  })

  test('reports draft as draft', () => {
    expect(effectiveStatus(makeInvoice({ status: 'draft' }), '2026-07-08')).toBe('draft')
  })

  test('sent invoice before its due date stays sent', () => {
    const invoice = makeInvoice({ status: 'sent', dueDate: '2026-07-20' })
    expect(effectiveStatus(invoice, '2026-07-08')).toBe('sent')
  })

  test('sent invoice past its due date becomes overdue', () => {
    const invoice = makeInvoice({ status: 'sent', dueDate: '2026-06-30' })
    expect(effectiveStatus(invoice, '2026-07-08')).toBe('overdue')
  })

  test('due today is not yet overdue', () => {
    const invoice = makeInvoice({ status: 'sent', dueDate: '2026-07-08' })
    expect(effectiveStatus(invoice, '2026-07-08')).toBe('sent')
  })
})

describe('outstanding', () => {
  test('sent and overdue invoices are outstanding', () => {
    expect(isOutstanding(makeInvoice({ status: 'sent', dueDate: '2026-07-20' }), '2026-07-08')).toBe(true)
    expect(isOutstanding(makeInvoice({ status: 'sent', dueDate: '2026-06-30' }), '2026-07-08')).toBe(true)
  })

  test('paid and draft invoices are not outstanding', () => {
    expect(isOutstanding(makeInvoice({ status: 'paid', paidDate: '2026-06-01' }), '2026-07-08')).toBe(false)
    expect(isOutstanding(makeInvoice({ status: 'draft' }), '2026-07-08')).toBe(false)
  })
})
