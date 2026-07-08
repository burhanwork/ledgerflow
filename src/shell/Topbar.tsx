import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/store'
import { initials } from '../lib/initials'
import { formatCents } from '../lib/money'
import { invoiceTotalCents } from '../data/invoice'

interface SearchHit {
  kind: 'invoice' | 'client'
  id: string
  title: string
  meta: string
  to: string
}

// Global top bar: company switcher, command-style search, and New Invoice.
export function Topbar() {
  const store = useStore()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)

  const clientNames = useMemo(
    () => new Map(store.clients.map((client) => [client.id, client.name])),
    [store.clients],
  )

  const hits = useMemo<SearchHit[]>(() => {
    const term = query.trim().toLowerCase()
    if (term.length < 1) {
      return []
    }

    const invoiceHits: SearchHit[] = store.invoices
      .filter((invoice) => {
        const client = clientNames.get(invoice.clientId) ?? ''
        return (
          invoice.number.toLowerCase().includes(term) ||
          client.toLowerCase().includes(term)
        )
      })
      .slice(0, 5)
      .map((invoice) => ({
        kind: 'invoice',
        id: invoice.id,
        title: invoice.number,
        meta: `${clientNames.get(invoice.clientId) ?? ''} · ${formatCents(invoiceTotalCents(invoice))}`,
        to: `/invoices/${invoice.id}`,
      }))

    const clientHits: SearchHit[] = store.clients
      .filter((client) => client.name.toLowerCase().includes(term))
      .slice(0, 4)
      .map((client) => ({
        kind: 'client',
        id: client.id,
        title: client.name,
        meta: client.email,
        to: `/clients/${client.id}`,
      }))

    return [...invoiceHits, ...clientHits]
  }, [query, store.invoices, store.clients, clientNames])

  function goTo(to: string) {
    setQuery('')
    setFocused(false)
    navigate(to)
  }

  return (
    <header className="topbar">
      <button className="company-switcher" type="button">
        <span className="company-mark">{initials(store.settings.businessName)}</span>
        {store.settings.businessName}
        <span className="caret">▾</span>
      </button>

      <div className="topbar-search">
        <span className="search-ic">⌕</span>
        <input
          type="text"
          placeholder="Search invoices, clients…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
        />
        {focused && query.trim().length > 0 ? (
          <div className="search-results">
            {hits.length === 0 ? (
              <div className="search-empty">No matches for “{query}”</div>
            ) : (
              hits.map((hit) => (
                <button
                  key={`${hit.kind}-${hit.id}`}
                  className="search-result"
                  onMouseDown={() => goTo(hit.to)}
                >
                  <span>{hit.kind === 'invoice' ? '🧾' : '👤'}</span>
                  <span className="strong">{hit.title}</span>
                  <span className="sr-meta">{hit.meta}</span>
                </button>
              ))
            )}
          </div>
        ) : null}
      </div>

      <div className="topbar-spacer" />

      <div className="topbar-actions">
        <button className="btn btn-primary" onClick={() => navigate('/invoices/new')}>
          + New Invoice
        </button>
        <div className="avatar">{initials(store.settings.ownerName)}</div>
      </div>
    </header>
  )
}
