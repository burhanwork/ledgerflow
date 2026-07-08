import type { Invoice, InvoiceStatus, ISODate, LineItem } from './types'
import { sumCents, taxCents } from '../lib/money'
import { TODAY } from '../lib/dates'

// Line total in integer cents.
export function lineItemCents(item: LineItem): number {
  return item.quantity * item.unitCents
}

export function subtotalCents(items: LineItem[]): number {
  return sumCents(items.map(lineItemCents))
}

export function invoiceTaxCents(invoice: Invoice): number {
  return taxCents(subtotalCents(invoice.lineItems), invoice.taxRatePct)
}

export function invoiceTotalCents(invoice: Invoice): number {
  return subtotalCents(invoice.lineItems) + invoiceTaxCents(invoice)
}

// Derives the effective status. A `sent` invoice past its due date reads as
// `overdue`; `draft` and `paid` are always reported as stored.
export function effectiveStatus(
  invoice: Invoice,
  today: ISODate = TODAY,
): InvoiceStatus {
  if (invoice.status === 'paid') {
    return 'paid'
  }
  if (invoice.status === 'draft') {
    return 'draft'
  }
  if (invoice.dueDate < today) {
    return 'overdue'
  }
  return 'sent'
}

export function isOutstanding(invoice: Invoice, today: ISODate = TODAY): boolean {
  const status = effectiveStatus(invoice, today)
  return status === 'sent' || status === 'overdue'
}
