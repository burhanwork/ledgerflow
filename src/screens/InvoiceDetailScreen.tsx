import { invoices, activityByInvoice, type Invoice } from '../data/mock'
import { subtotal, taxAmount, invoiceTotal, formatCurrency } from '../data/totals'
import { StatusPill } from '../components/StatusPill'

interface InvoiceDetailScreenProps {
  invoiceId: string
  onBack: () => void
}

function statusHeadline(invoice: Invoice): string {
  return `${invoice.status} ${invoice.dateLabel.replace(/^(due|paid) /, '')}`
    .toUpperCase()
    .trim()
}

export function InvoiceDetailScreen({ invoiceId, onBack }: InvoiceDetailScreenProps) {
  const invoice = invoices.find((inv) => inv.id === invoiceId)

  if (!invoice) {
    return (
      <div className="screen">
        <div className="backrow">
          <button className="backbtn" onClick={onBack} aria-label="Back">
            ‹
          </button>
          <h1 style={{ fontSize: 19 }}>Not found</h1>
        </div>
        <p className="empty">That invoice could not be found.</p>
      </div>
    )
  }

  const activity = activityByInvoice[invoice.id] ?? []
  const tax = taxAmount(invoice.lineItems, invoice.taxRate)

  return (
    <div className="screen">
      <div className="backrow">
        <button className="backbtn" onClick={onBack} aria-label="Back to invoices">
          ‹
        </button>
        <h1 style={{ fontSize: 19 }}>{invoice.number}</h1>
        <div style={{ marginLeft: 'auto' }}>
          <StatusPill status={invoice.status} label={statusHeadline(invoice)} />
        </div>
      </div>

      <div className="invoice-card">
        <div className="ic-head">
          <div>
            <b>{invoice.client}</b>
            <span>{invoice.email}</span>
          </div>
          <div style={{ textAlign: 'right' }}>
            <b style={{ fontSize: 13 }}>LedgerFlow</b>
            <span>{invoice.issuedLabel}</span>
          </div>
        </div>

        {invoice.lineItems.map((item) => (
          <div className="line" key={item.description}>
            <span>{item.description}</span>
            <b>{formatCurrency(item.amount)}</b>
          </div>
        ))}

        <div className="line last">
          <span>Tax ({Math.round(invoice.taxRate * 100)}%)</span>
          <b>{formatCurrency(tax)}</b>
        </div>

        <div className="total-line">
          <span>Total due</span>
          <span>{formatCurrency(invoiceTotal(invoice))}</span>
        </div>
      </div>

      <div className="paybtns">
        <button className="paybtn primary">Send reminder</button>
        <button className="paybtn ghost">Download PDF</button>
      </div>

      <div className="sechead">
        <b>Activity</b>
      </div>
      <div className="timeline">
        {activity.map((event) => (
          <div className="tl" key={event.label}>
            <div className={`dot2${event.done ? '' : ' off'}`} />
            <span>
              {event.done ? <b>{event.label}</b> : event.label}
              {event.meta ? ` · ${event.meta}` : ''}
            </span>
          </div>
        ))}
      </div>

      <p className="muted" style={{ fontSize: 11, marginTop: 4 }}>
        Subtotal {formatCurrency(subtotal(invoice.lineItems))}
      </p>
    </div>
  )
}
