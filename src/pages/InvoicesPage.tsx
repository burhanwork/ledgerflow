import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { Invoice, InvoiceStatus } from '../data/types'
import { effectiveStatus, invoiceTotalCents, isOutstanding } from '../data/invoice'
import { useStore } from '../store/store'
import { clientLookup } from '../store/selectors'
import { formatCents } from '../lib/money'
import { formatDateShort, TODAY } from '../lib/dates'
import { StatusBadge } from '../components/StatusBadge'
import { ClientDot } from '../components/ClientDot'
import { EmptyState } from '../components/EmptyState'
import { Pager } from '../components/Pager'

const PAGE_SIZE = 9

type StatusFilter = 'all' | InvoiceStatus
type SortKey = 'number' | 'client' | 'issueDate' | 'dueDate' | 'amount' | 'status'
type SortDir = 'asc' | 'desc'

interface SortState {
  key: SortKey
  dir: SortDir
}

const STATUS_CHIPS: { label: string; value: StatusFilter }[] = [
  { label: 'All', value: 'all' },
  { label: 'Draft', value: 'draft' },
  { label: 'Sent', value: 'sent' },
  { label: 'Overdue', value: 'overdue' },
  { label: 'Paid', value: 'paid' },
]

interface ColumnDef {
  key: SortKey
  label: string
  right?: boolean
}

const COLUMNS: ColumnDef[] = [
  { key: 'number', label: 'Number' },
  { key: 'client', label: 'Client' },
  { key: 'issueDate', label: 'Issued' },
  { key: 'dueDate', label: 'Due' },
  { key: 'amount', label: 'Amount', right: true },
  { key: 'status', label: 'Status' },
]

function compareInvoices(
  a: Invoice,
  b: Invoice,
  sort: SortState,
  clients: Map<string, { name: string }>,
): number {
  const direction = sort.dir === 'asc' ? 1 : -1
  switch (sort.key) {
    case 'number':
      return a.number.localeCompare(b.number) * direction
    case 'client': {
      const nameA = clients.get(a.clientId)?.name ?? ''
      const nameB = clients.get(b.clientId)?.name ?? ''
      return nameA.localeCompare(nameB) * direction
    }
    case 'issueDate':
      return a.issueDate.localeCompare(b.issueDate) * direction
    case 'dueDate':
      return a.dueDate.localeCompare(b.dueDate) * direction
    case 'amount':
      return (invoiceTotalCents(a) - invoiceTotalCents(b)) * direction
    case 'status':
      return effectiveStatus(a, TODAY).localeCompare(effectiveStatus(b, TODAY)) * direction
    default:
      return 0
  }
}

export function InvoicesPage() {
  const store = useStore()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [sort, setSort] = useState<SortState>({ key: 'issueDate', dir: 'desc' })
  const [page, setPage] = useState(1)

  const clients = useMemo(() => clientLookup(store.clients), [store.clients])

  function handleSearch(value: string) {
    setSearch(value)
    setPage(1)
  }

  function handleFilter(value: StatusFilter) {
    setStatusFilter(value)
    setPage(1)
  }

  function handleSort(key: SortKey) {
    setSort((prev) =>
      prev.key === key ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' },
    )
    setPage(1)
  }

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()

    const matches = store.invoices.filter((invoice) => {
      const status = effectiveStatus(invoice, TODAY)
      if (statusFilter !== 'all' && status !== statusFilter) {
        return false
      }
      if (!query) {
        return true
      }
      const clientName = clients.get(invoice.clientId)?.name ?? ''
      return (
        invoice.number.toLowerCase().includes(query) ||
        clientName.toLowerCase().includes(query)
      )
    })

    return [...matches].sort((a, b) => compareInvoices(a, b, sort, clients))
  }, [store.invoices, search, statusFilter, sort, clients])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const outstandingCount = useMemo(
    () => store.invoices.filter((invoice) => isOutstanding(invoice, TODAY)).length,
    [store.invoices],
  )

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Invoices</h1>
          <div className="sub">
            {store.invoices.length} invoices · {outstandingCount} outstanding
          </div>
        </div>
      </div>

      <div className="toolbar">
        <input
          className="input"
          placeholder="Search number or client…"
          value={search}
          onChange={(event) => handleSearch(event.target.value)}
        />
        <div className="spacer" />
        <Link className="btn btn-primary" to="/invoices/new">
          + New invoice
        </Link>
      </div>

      <div className="chip-row">
        {STATUS_CHIPS.map((chip) => (
          <button
            key={chip.value}
            className={`chip ${statusFilter === chip.value ? 'on' : ''}`}
            onClick={() => handleFilter(chip.value)}
          >
            {chip.label}
          </button>
        ))}
      </div>

      <div className="card">
        {pageItems.length === 0 ? (
          <EmptyState icon="🔎" title="No invoices found" note="Try a different search or filter." />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  {COLUMNS.map((column) => (
                    <th
                      key={column.key}
                      className={`sortable ${column.right ? 'right' : ''}`}
                      onClick={() => handleSort(column.key)}
                    >
                      {column.label}
                      {sort.key === column.key ? (
                        <span className="sort-caret">{sort.dir === 'asc' ? '▲' : '▼'}</span>
                      ) : null}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageItems.map((invoice) => {
                  const client = clients.get(invoice.clientId)
                  return (
                    <tr
                      key={invoice.id}
                      className="clickable"
                      onClick={() => navigate(`/invoices/${invoice.id}`)}
                    >
                      <td>{invoice.number}</td>
                      <td>
                        <div className="cell-client">
                          <ClientDot name={client?.name ?? 'Unknown'} color={client?.color ?? '#8a8f98'} />
                          {client?.name ?? 'Unknown client'}
                        </div>
                      </td>
                      <td>{formatDateShort(invoice.issueDate)}</td>
                      <td>{formatDateShort(invoice.dueDate)}</td>
                      <td className="right strong">{formatCents(invoiceTotalCents(invoice))}</td>
                      <td>
                        <StatusBadge status={effectiveStatus(invoice, TODAY)} />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {filtered.length > 0 ? (
          <Pager
            page={currentPage}
            pageCount={pageCount}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
            onPage={setPage}
          />
        ) : null}
      </div>
    </div>
  )
}
