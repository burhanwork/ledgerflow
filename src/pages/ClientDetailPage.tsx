import { useMemo } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../store/store'
import { effectiveStatus, invoiceTotalCents, isOutstanding } from '../data/invoice'
import { formatCents, sumCents } from '../lib/money'
import { formatDate, TODAY } from '../lib/dates'
import { initials } from '../lib/initials'
import { StatusBadge } from '../components/StatusBadge'
import { EmptyState } from '../components/EmptyState'

export function ClientDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const store = useStore()

  const client = useMemo(() => store.clients.find((c) => c.id === id), [store.clients, id])

  const invoices = useMemo(
    () =>
      store.invoices
        .filter((invoice) => invoice.clientId === id)
        .sort((a, b) => (a.issueDate < b.issueDate ? 1 : a.issueDate > b.issueDate ? -1 : 0)),
    [store.invoices, id],
  )

  const outstandingForClient = useMemo(
    () =>
      sumCents(
        invoices.filter((invoice) => isOutstanding(invoice, TODAY)).map(invoiceTotalCents),
      ),
    [invoices],
  )

  if (!client) {
    return (
      <>
        <div className="page-head">
          <div>
            <h1>Client not found</h1>
          </div>
        </div>
        <EmptyState icon="👥" title="Client not found" note="This client may have been removed." />
        <div style={{ marginTop: 16 }}>
          <Link className="btn btn-ghost btn-sm" to="/clients">
            ← Clients
          </Link>
        </div>
      </>
    )
  }

  return (
    <>
      <div style={{ marginBottom: 12 }}>
        <Link className="btn btn-ghost btn-sm" to="/clients">
          ← Clients
        </Link>
      </div>

      <div className="page-head">
        <div className="client-header">
          <div className="client-avatar" style={{ background: client.color }}>
            {initials(client.name)}
          </div>
          <div>
            <h1>{client.name}</h1>
            <div className="sub">{client.contactName}</div>
          </div>
        </div>
        <div className="page-head-actions">
          <Link className="btn btn-primary" to="/invoices/new">
            + New invoice
          </Link>
        </div>
      </div>

      <div className="detail-grid">
        <div className="card">
          <div className="info-list">
            <div className="il-row">
              <div className="il-label">Email</div>
              <div className="il-value">{client.email}</div>
            </div>
            <div className="il-row">
              <div className="il-label">Phone</div>
              <div className="il-value">{client.phone}</div>
            </div>
            <div className="il-row">
              <div className="il-label">Address</div>
              <div className="il-value">{client.address}</div>
            </div>
            <div className="il-row">
              <div className="il-label">City</div>
              <div className="il-value">{client.city}</div>
            </div>
            <div className="il-row">
              <div className="il-label">Client since</div>
              <div className="il-value">{formatDate(client.createdAt)}</div>
            </div>
            <div className="il-row">
              <div className="il-label">Outstanding</div>
              <div className="il-value">{formatCents(outstandingForClient)}</div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <h3>Invoice history</h3>
              <div className="sub">{invoices.length} invoices</div>
            </div>
          </div>
          {invoices.length === 0 ? (
            <EmptyState icon="🧾" title="No invoices yet" />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Number</th>
                    <th>Issued</th>
                    <th>Due</th>
                    <th className="right">Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((invoice) => (
                    <tr
                      key={invoice.id}
                      className="clickable"
                      onClick={() => navigate(`/invoices/${invoice.id}`)}
                    >
                      <td className="strong">{invoice.number}</td>
                      <td>{formatDate(invoice.issueDate)}</td>
                      <td>{formatDate(invoice.dueDate)}</td>
                      <td className="right">{formatCents(invoiceTotalCents(invoice))}</td>
                      <td>
                        <StatusBadge status={effectiveStatus(invoice, TODAY)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
