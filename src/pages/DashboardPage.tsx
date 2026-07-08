import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store/store'
import { effectiveStatus, invoiceTotalCents } from '../data/invoice'
import { formatCents } from '../lib/money'
import { TODAY, monthKey, monthLabel, recentMonthKeys } from '../lib/dates'
import {
  cashFlowSeries,
  collectedInMonth,
  countByStatus,
  expensesByCategory,
  outstandingCents,
  overdueCents,
  profitLossRows,
  sumProfitLoss,
} from '../store/selectors'
import { CATEGORY_COLORS } from '../lib/categoryColors'
import { StatusBadge } from '../components/StatusBadge'
import { ClientDot } from '../components/ClientDot'
import { AreaChart, type AreaPoint } from '../components/charts/AreaChart'
import { DonutChart, type DonutSlice } from '../components/charts/DonutChart'
import type { Client, Invoice } from '../data/types'

function pctChange(current: number, previous: number): number {
  if (previous === 0) {
    return current === 0 ? 0 : 100
  }
  return Math.round(((current - previous) / previous) * 100)
}

export function DashboardPage() {
  const store = useStore()

  const statusCounts = useMemo(
    () => countByStatus(store.invoices, TODAY),
    [store.invoices],
  )

  const outstandingCount = useMemo(
    () =>
      store.invoices.filter((invoice) => {
        const status = effectiveStatus(invoice, TODAY)
        return status === 'sent' || status === 'overdue'
      }).length,
    [store.invoices],
  )

  const thisMonthKey = monthKey(TODAY)
  const prevMonthKey = recentMonthKeys(TODAY, 2)[0]
  const collectedThisMonth = useMemo(
    () => collectedInMonth(store.invoices, thisMonthKey),
    [store.invoices, thisMonthKey],
  )
  const collectedPrevMonth = useMemo(
    () => collectedInMonth(store.invoices, prevMonthKey),
    [store.invoices, prevMonthKey],
  )
  const collectedDelta = pctChange(collectedThisMonth, collectedPrevMonth)

  const cashFlowPoints: AreaPoint[] = useMemo(() => {
    const months = recentMonthKeys(TODAY, 6)
    return cashFlowSeries(store.invoices, store.expenses, months).map((point) => ({
      label: monthLabel(point.key).split(' ')[0],
      inCents: point.inCents,
      outCents: point.outCents,
    }))
  }, [store.invoices, store.expenses])

  const plTotals = useMemo(() => {
    const months = recentMonthKeys(TODAY, 6)
    return sumProfitLoss(profitLossRows(store.invoices, store.expenses, months))
  }, [store.invoices, store.expenses])

  const expensePct =
    plTotals.revenueCents > 0
      ? Math.min(100, Math.round((plTotals.expenseCents / plTotals.revenueCents) * 100))
      : 0

  const recentInvoices = useMemo(
    () =>
      [...store.invoices]
        .sort((a, b) => (a.issueDate < b.issueDate ? 1 : a.issueDate > b.issueDate ? -1 : 0))
        .slice(0, 5),
    [store.invoices],
  )

  const clientById = useMemo(
    () => new Map(store.clients.map((client) => [client.id, client])),
    [store.clients],
  )

  const donutSlices: DonutSlice[] = useMemo(
    () =>
      expensesByCategory(store.expenses).map((row) => ({
        label: row.category,
        cents: row.cents,
        color: CATEGORY_COLORS[row.category],
      })),
    [store.expenses],
  )

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Dashboard</h1>
          <div className="sub">Here's how {store.settings.businessName} is doing.</div>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi">
          <div className="kpi-top">
            <span className="kpi-label">Outstanding</span>
            <span className="kpi-ic">💰</span>
          </div>
          <div className="kpi-value">{formatCents(outstandingCents(store.invoices, TODAY))}</div>
          <div className="kpi-delta flat">{outstandingCount} open</div>
        </div>

        <div className="kpi">
          <div className="kpi-top">
            <span className="kpi-label">Overdue</span>
            <span className="kpi-ic">⚠️</span>
          </div>
          <div className="kpi-value">{formatCents(overdueCents(store.invoices, TODAY))}</div>
          <div className={`kpi-delta ${(statusCounts.overdue ?? 0) > 0 ? 'down' : 'flat'}`}>
            {statusCounts.overdue ?? 0} invoices
          </div>
        </div>

        <div className="kpi">
          <div className="kpi-top">
            <span className="kpi-label">Collected this month</span>
            <span className="kpi-ic">📈</span>
          </div>
          <div className="kpi-value">{formatCents(collectedThisMonth)}</div>
          <div className={`kpi-delta ${collectedDelta >= 0 ? 'up' : 'down'}`}>
            {collectedDelta >= 0 ? '+' : ''}
            {collectedDelta}% vs last month
          </div>
        </div>

        <div className="kpi">
          <div className="kpi-top">
            <span className="kpi-label">Active clients</span>
            <span className="kpi-ic">👥</span>
          </div>
          <div className="kpi-value">{store.clients.length}</div>
          <div className="kpi-delta flat">across {store.clients.length} accounts</div>
        </div>
      </div>

      <div className="dash-cols">
        <div className="card">
          <div className="card-head">
            <div>
              <h3>Cash flow</h3>
              <div className="sub">Last 6 months · money in vs out</div>
            </div>
            <div className="chart-legend">
              <span>
                <span className="dot" style={{ background: 'var(--brand)' }} />
                Money in
              </span>
              <span>
                <span className="dot" style={{ background: '#ea580c' }} />
                Money out
              </span>
            </div>
          </div>
          <div className="card-pad">
            <AreaChart points={cashFlowPoints} />
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <h3>Profit &amp; loss</h3>
              <div className="sub">Last 6 months</div>
            </div>
          </div>
          <div className="pl-mini">
            <div className="pl-mini-row">
              <span>Revenue</span>
              <b>{formatCents(plTotals.revenueCents)}</b>
            </div>
            <div className="pl-mini-row">
              <span>Tax collected</span>
              <b>{formatCents(plTotals.taxCents)}</b>
            </div>
            <div className="pl-mini-row">
              <span>Expenses</span>
              <b>{formatCents(plTotals.expenseCents)}</b>
            </div>
            <div className="pl-mini-row total">
              <span>Net profit</span>
              <b>{formatCents(plTotals.revenueCents - plTotals.expenseCents)}</b>
            </div>
            <div className="pl-bar">
              <span style={{ width: `${expensePct}%`, background: 'var(--overdue-bg)' }} />
              <span style={{ width: `${100 - expensePct}%`, background: 'var(--brand)' }} />
            </div>
          </div>
        </div>
      </div>

      <div className="dash-cols">
        <div className="card">
          <div className="card-head">
            <div>
              <h3>Recent invoices</h3>
            </div>
            <Link to="/invoices" className="btn btn-sm btn-ghost">
              View all
            </Link>
          </div>
          <div>
            {recentInvoices.map((invoice) => (
              <RecentInvoiceRow key={invoice.id} invoice={invoice} client={clientById.get(invoice.clientId)} />
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <div>
              <h3>Expenses by category</h3>
              <div className="sub">This year</div>
            </div>
          </div>
          <div className="card-pad">
            <DonutChart slices={donutSlices} centerLabel="Spent" />
          </div>
        </div>
      </div>
    </>
  )
}

interface RecentInvoiceRowProps {
  invoice: Invoice
  client: Client | undefined
}

function RecentInvoiceRow({ invoice, client }: RecentInvoiceRowProps) {
  return (
    <Link to={`/invoices/${invoice.id}`} className="recent-invoice-row">
      <ClientDot name={client?.name ?? 'Unknown'} color={client?.color ?? '#7d938a'} />
      <div>
        <div className="strong">{client?.name ?? 'Unknown client'}</div>
        <div className="muted">{invoice.number}</div>
      </div>
      <StatusBadge status={effectiveStatus(invoice)} />
      <span className="ri-amt">{formatCents(invoiceTotalCents(invoice))}</span>
    </Link>
  )
}
