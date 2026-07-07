import { useMemo, useState } from 'react'
import { invoices, type InvoiceStatus } from '../data/mock'
import { InvoiceRow } from '../components/InvoiceRow'

type FilterKey = 'all' | InvoiceStatus

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'draft', label: 'Draft' },
  { key: 'due', label: 'Due' },
  { key: 'paid', label: 'Paid' },
]

interface InvoicesScreenProps {
  onOpenInvoice: (id: string) => void
}

export function InvoicesScreen({ onOpenInvoice }: InvoicesScreenProps) {
  const [filter, setFilter] = useState<FilterKey>('all')

  const visible = useMemo(() => {
    if (filter === 'all') return invoices
    if (filter === 'due') {
      return invoices.filter((inv) => inv.status === 'due' || inv.status === 'overdue')
    }
    return invoices.filter((inv) => inv.status === filter)
  }, [filter])

  return (
    <div className="screen">
      <div className="toprow">
        <h1>Invoices</h1>
        <button className="newbtn">+ New invoice</button>
      </div>

      <div className="outstanding">
        <small>OUTSTANDING</small>
        <b>$18,420</b>
        <div className="sub">across 7 open invoices · 2 overdue</div>
      </div>

      <div className="filters" role="tablist" aria-label="Invoice status filter">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            className={`fchip${filter === f.key ? ' on' : ''}`}
            onClick={() => setFilter(f.key)}
            role="tab"
            aria-selected={filter === f.key}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="sechead">
        <b>Recent</b>
        <a href="#">Sort ▾</a>
      </div>

      {visible.length === 0 ? (
        <p className="empty">No invoices in this view.</p>
      ) : (
        visible.map((invoice) => (
          <InvoiceRow key={invoice.id} invoice={invoice} onSelect={onOpenInvoice} />
        ))
      )}
    </div>
  )
}
