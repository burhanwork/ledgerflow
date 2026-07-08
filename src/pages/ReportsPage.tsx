import { useMemo } from 'react'
import { useStore } from '../store/store'
import { TODAY, monthLabel, recentMonthKeys } from '../lib/dates'
import { formatCents, formatCentsPlain } from '../lib/money'
import { clientSummaries, profitLossRows, sumProfitLoss } from '../store/selectors'
import { toCsv, downloadCsv } from '../lib/csv'
import { ClientDot } from '../components/ClientDot'

const REPORT_MONTH_COUNT = 6

export function ReportsPage() {
  const store = useStore()

  const months = useMemo(() => recentMonthKeys(TODAY, REPORT_MONTH_COUNT), [])
  const rows = useMemo(
    () => profitLossRows(store.invoices, store.expenses, months),
    [store.invoices, store.expenses, months],
  )
  const totals = useMemo(() => sumProfitLoss(rows), [rows])
  const clients = useMemo(
    () => clientSummaries(store.clients, store.invoices, TODAY),
    [store.clients, store.invoices],
  )

  function exportProfitLoss() {
    const csv = toCsv(
      ['Month', 'Revenue', 'Tax', 'Expenses', 'Net'],
      rows.map((row) => [
        monthLabel(row.key),
        formatCentsPlain(row.revenueCents),
        formatCentsPlain(row.taxCents),
        formatCentsPlain(row.expenseCents),
        formatCentsPlain(row.netCents),
      ]),
    )
    downloadCsv('ledgerflow-pl.csv', csv)
  }

  function exportTaxSummary() {
    const csv = toCsv(
      ['Month', 'Taxable revenue', 'Tax collected'],
      rows.map((row) => [
        monthLabel(row.key),
        formatCentsPlain(row.revenueCents),
        formatCentsPlain(row.taxCents),
      ]),
    )
    downloadCsv('ledgerflow-tax.csv', csv)
  }

  function exportClients() {
    const csv = toCsv(
      ['Client', 'Invoices', 'Billed', 'Outstanding'],
      clients.map((summary) => [
        summary.client.name,
        summary.invoiceCount,
        formatCentsPlain(summary.billedCents),
        formatCentsPlain(summary.outstandingCents),
      ]),
    )
    downloadCsv('ledgerflow-clients.csv', csv)
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Reports</h1>
          <div className="sub">
            Profit &amp; loss and tax summary · {monthLabel(months[0])} – {monthLabel(months[months.length - 1])}
          </div>
        </div>
      </div>

      <div className="report-section">
        <div className="card">
          <div className="card-head">
            <h3>Profit &amp; loss statement</h3>
            <button className="btn btn-ghost btn-sm" onClick={exportProfitLoss}>
              Export CSV
            </button>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th className="right">Revenue</th>
                  <th className="right">Tax collected</th>
                  <th className="right">Expenses</th>
                  <th className="right">Net profit</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.key}>
                    <td>{monthLabel(row.key)}</td>
                    <td className="right">{formatCents(row.revenueCents)}</td>
                    <td className="right">{formatCents(row.taxCents)}</td>
                    <td className="right">{formatCents(row.expenseCents)}</td>
                    <td
                      className="right"
                      style={{ color: row.netCents >= 0 ? 'var(--success, #2e7d4f)' : 'var(--danger)' }}
                    >
                      {formatCents(row.netCents)}
                    </td>
                  </tr>
                ))}
                <tr>
                  <td className="strong">Total</td>
                  <td className="right strong">{formatCents(totals.revenueCents)}</td>
                  <td className="right strong">{formatCents(totals.taxCents)}</td>
                  <td className="right strong">{formatCents(totals.expenseCents)}</td>
                  <td
                    className="right strong"
                    style={{ color: totals.netCents >= 0 ? 'var(--success, #2e7d4f)' : 'var(--danger)' }}
                  >
                    {formatCents(totals.netCents)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="report-section">
        <div className="card">
          <div className="card-head">
            <h3>Tax summary</h3>
            <button className="btn btn-ghost btn-sm" onClick={exportTaxSummary}>
              Export CSV
            </button>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th className="right">Taxable revenue</th>
                  <th className="right">Tax collected</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.key}>
                    <td>{monthLabel(row.key)}</td>
                    <td className="right">{formatCents(row.revenueCents)}</td>
                    <td className="right">{formatCents(row.taxCents)}</td>
                  </tr>
                ))}
                <tr>
                  <td className="strong">Total</td>
                  <td className="right strong">{formatCents(totals.revenueCents)}</td>
                  <td className="right strong">{formatCents(totals.taxCents)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="tax-note">
            Based on a default rate of {store.settings.defaultTaxRatePct}% · figures are estimates, not filed returns.
          </div>
        </div>
      </div>

      <div className="report-section">
        <div className="card">
          <div className="card-head">
            <h3>Revenue by client</h3>
            <button className="btn btn-ghost btn-sm" onClick={exportClients}>
              Export CSV
            </button>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Invoices</th>
                  <th className="right">Billed</th>
                  <th className="right">Outstanding</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((summary) => (
                  <tr key={summary.client.id}>
                    <td className="cell-client">
                      <ClientDot name={summary.client.name} color={summary.client.color} />
                      {summary.client.name}
                    </td>
                    <td>{summary.invoiceCount}</td>
                    <td className="right">{formatCents(summary.billedCents)}</td>
                    <td className="right">{formatCents(summary.outstandingCents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  )
}
