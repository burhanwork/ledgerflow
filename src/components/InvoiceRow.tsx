import type { Invoice } from '../data/mock'
import { invoiceTotal, formatCurrency } from '../data/totals'
import { StatusPill } from './StatusPill'

interface InvoiceRowProps {
  invoice: Invoice
  onSelect: (id: string) => void
}

export function InvoiceRow({ invoice, onSelect }: InvoiceRowProps) {
  return (
    <button className="inv tappable" onClick={() => onSelect(invoice.id)}>
      <div className="logo" style={{ background: invoice.clientColor }}>
        {invoice.clientInitials}
      </div>
      <div className="info">
        <b>{invoice.client}</b>
        <span>
          {invoice.number} · {invoice.dateLabel}
        </span>
      </div>
      <div className="amt">
        <b>{formatCurrency(invoiceTotal(invoice))}</b>
        <StatusPill status={invoice.status} />
      </div>
    </button>
  )
}
