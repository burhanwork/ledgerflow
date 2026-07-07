import type { Invoice, LineItem } from './mock'

export function subtotal(items: LineItem[]): number {
  return items.reduce((sum, item) => sum + item.amount, 0)
}

export function taxAmount(items: LineItem[], taxRate: number): number {
  return Math.round(subtotal(items) * taxRate)
}

export function invoiceTotal(invoice: Invoice): number {
  return subtotal(invoice.lineItems) + taxAmount(invoice.lineItems, invoice.taxRate)
}

export function formatCurrency(amount: number): string {
  return `$${amount.toLocaleString('en-US')}`
}
