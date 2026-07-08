import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import type { Invoice, InvoiceStatus } from '../data/types'
import {
  effectiveStatus,
  invoiceTaxCents,
  invoiceTotalCents,
  isOutstanding,
  lineItemCents,
  subtotalCents,
} from '../data/invoice'
import { useStore } from '../store/store'
import { clientLookup } from '../store/selectors'
import { formatCents } from '../lib/money'
import { daysBetween, formatDate, TODAY } from '../lib/dates'
import { toCsv, downloadCsv } from '../lib/csv'
import { StatusBadge } from '../components/StatusBadge'
import { EmptyState } from '../components/EmptyState'
import { Modal } from '../components/Modal'

interface DueInfo {
  text: string
  danger: boolean
}

function dueInfo(invoice: Invoice, status: InvoiceStatus): DueInfo {
  if (status === 'paid') {
    const paidDate = invoice.paidDate ?? invoice.dueDate
    return { text: `Paid on ${formatDate(paidDate)}`, danger: false }
  }

  const diff = daysBetween(TODAY, invoice.dueDate)
  if (diff > 0) {
    return { text: `Due in ${diff} days`, danger: false }
  }
  if (diff === 0) {
    return { text: 'Due today', danger: false }
  }
  return { text: `${Math.abs(diff)} days overdue`, danger: true }
}

export function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>()
  const store = useStore()
  const navigate = useNavigate()
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const invoice = store.invoices.find((candidate) => candidate.id === id)
  const clients = useMemo(() => clientLookup(store.clients), [store.clients])

  if (!invoice) {
    return (
      <div>
        <div className="page-head">
          <div>
            <Link className="btn btn-ghost btn-sm" to="/invoices">
              ← Back
            </Link>
          </div>
        </div>
        <EmptyState icon="🧾" title="Invoice not found" />
      </div>
    )
  }

  const client = clients.get(invoice.clientId)
  const status = effectiveStatus(invoice, TODAY)
  const outstanding = isOutstanding(invoice, TODAY)
  const due = dueInfo(invoice, status)

  const subtotal = subtotalCents(invoice.lineItems)
  const tax = invoiceTaxCents(invoice)
  const total = invoiceTotalCents(invoice)

  const enabledMethods = store.settings.paymentMethods.filter((method) => method.enabled)

  const handleMarkSent = () => {
    store.markInvoiceSent(invoice.id)
  }

  const handleMarkPaid = () => {
    store.markInvoicePaid(invoice.id, TODAY)
  }

  const handleDelete = () => {
    store.deleteInvoice(invoice.id)
    navigate('/invoices')
  }

  const handleDownload = () => {
    const rows: (string | number)[][] = invoice.lineItems.map((item) => [
      item.description,
      item.quantity,
      formatCents(item.unitCents),
      formatCents(lineItemCents(item)),
    ])
    rows.push(['', '', 'Subtotal', formatCents(subtotal)])
    rows.push(['', '', `Tax (${invoice.taxRatePct}%)`, formatCents(tax)])
    rows.push(['', '', 'Total', formatCents(total)])

    const csv = toCsv(['Description', 'Qty', 'Unit', 'Amount'], rows)
    downloadCsv(`${invoice.number}.csv`, csv)
  }

  return (
    <div>
      <div className="doc-toolbar">
        <Link className="btn btn-ghost btn-sm" to="/invoices">
          ← Back
        </Link>
        <span style={{ flex: 1 }} />
        {status === 'draft' ? (
          <button className="btn btn-subtle" onClick={handleMarkSent}>
            Mark as sent
          </button>
        ) : null}
        {outstanding ? (
          <button className="btn btn-primary" onClick={handleMarkPaid}>
            Mark as paid
          </button>
        ) : null}
        <button className="btn btn-ghost" onClick={handleDownload}>
          Download CSV
        </button>
        <button className="btn btn-ghost" onClick={() => window.print()}>
          Print
        </button>
        <button className="btn btn-danger" onClick={() => setConfirmingDelete(true)}>
          Delete
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <StatusBadge status={status} />
        <span style={due.danger ? { color: 'var(--danger)' } : undefined}>{due.text}</span>
      </div>

      <div className="invoice-doc">
        <div className="doc-head">
          <div className="doc-brand">
            <span className="doc-mark">{store.settings.businessName.charAt(0)}</span>
            <div>
              <b>{store.settings.businessName}</b>
              <br />
              <span>{store.settings.email}</span>
            </div>
          </div>
          <div className="doc-title">
            <h1>Invoice</h1>
            <div className="doc-number">{invoice.number}</div>
          </div>
        </div>

        <div className="doc-meta">
          <div>
            <div className="dm-label">Billed to</div>
            <b>{client?.name ?? 'Unknown client'}</b>
            {client ? (
              <>
                <div className="dm-line">{client.contactName}</div>
                <div className="dm-line">{client.email}</div>
                <div className="dm-line">{client.address}</div>
                <div className="dm-line">{client.city}</div>
              </>
            ) : null}
          </div>
          <div className="doc-dates">
            <div className="dd-row">
              <span>Issued</span>
              <b>{formatDate(invoice.issueDate)}</b>
            </div>
            <div className="dd-row">
              <span>Due</span>
              <b>{formatDate(invoice.dueDate)}</b>
            </div>
            <div className="dd-row">
              <span>Amount due</span>
              <b>{formatCents(total)}</b>
            </div>
          </div>
        </div>

        <table className="doc-table">
          <thead>
            <tr>
              <th>Description</th>
              <th className="right">Qty</th>
              <th className="right">Unit price</th>
              <th className="right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoice.lineItems.map((item) => (
              <tr key={item.id}>
                <td className="desc">{item.description}</td>
                <td className="right">{item.quantity}</td>
                <td className="right">{formatCents(item.unitCents)}</td>
                <td className="right">{formatCents(lineItemCents(item))}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="doc-totals">
          <div className="doc-totals-inner">
            <div className="doc-total-row">
              <span>Subtotal</span>
              <span className="num">{formatCents(subtotal)}</span>
            </div>
            <div className="doc-total-row">
              <span>Tax ({invoice.taxRatePct}%)</span>
              <span className="num">{formatCents(tax)}</span>
            </div>
            <div className="doc-total-row grand">
              <span>Total</span>
              <span className="num">{formatCents(total)}</span>
            </div>
          </div>
        </div>

        {invoice.notes ? (
          <div className="doc-notes">
            <div className="dn-label">Notes</div>
            <div>{invoice.notes}</div>
          </div>
        ) : null}

        <div className="doc-notes">
          <div className="dn-label">Payment methods</div>
          <div>
            {enabledMethods.length > 0
              ? enabledMethods.map((method) => method.label).join(', ')
              : 'Contact us for payment instructions.'}
          </div>
        </div>
      </div>

      {confirmingDelete ? (
        <Modal
          title="Delete invoice"
          onClose={() => setConfirmingDelete(false)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setConfirmingDelete(false)}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={handleDelete}>
                Delete invoice
              </button>
            </>
          }
        >
          <p>
            Delete invoice {invoice.number}? This can't be undone.
          </p>
        </Modal>
      ) : null}
    </div>
  )
}
