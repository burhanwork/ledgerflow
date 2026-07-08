import type {
  Client,
  Expense,
  ExpenseCategory,
  Invoice,
  ISODate,
} from '../data/types'
import { effectiveStatus, invoiceTotalCents, invoiceTaxCents } from '../data/invoice'
import { subtotalCents } from '../data/invoice'
import { monthKey } from '../lib/dates'
import { sumCents } from '../lib/money'

export function clientLookup(clients: Client[]): Map<string, Client> {
  return new Map(clients.map((client) => [client.id, client]))
}

export function clientName(clients: Client[], clientId: string): string {
  return clientLookup(clients).get(clientId)?.name ?? 'Unknown client'
}

// --- Dashboard headline figures -------------------------------------------

export function outstandingCents(invoices: Invoice[], today: ISODate): number {
  return sumCents(
    invoices
      .filter((invoice) => {
        const status = effectiveStatus(invoice, today)
        return status === 'sent' || status === 'overdue'
      })
      .map(invoiceTotalCents),
  )
}

export function overdueCents(invoices: Invoice[], today: ISODate): number {
  return sumCents(
    invoices
      .filter((invoice) => effectiveStatus(invoice, today) === 'overdue')
      .map(invoiceTotalCents),
  )
}

export function countByStatus(
  invoices: Invoice[],
  today: ISODate,
): Record<string, number> {
  return invoices.reduce<Record<string, number>>((counts, invoice) => {
    const status = effectiveStatus(invoice, today)
    counts[status] = (counts[status] ?? 0) + 1
    return counts
  }, {})
}

// Cash collected in a given month, keyed by the date the invoice was paid.
export function collectedInMonth(invoices: Invoice[], key: string): number {
  return sumCents(
    invoices
      .filter((invoice) => invoice.paidDate && monthKey(invoice.paidDate) === key)
      .map(invoiceTotalCents),
  )
}

export function expensesInMonth(expenses: Expense[], key: string): number {
  return sumCents(
    expenses
      .filter((expense) => monthKey(expense.date) === key)
      .map((expense) => expense.amountCents),
  )
}

export interface CashFlowPoint {
  key: string
  inCents: number
  outCents: number
}

// Cash-basis in/out series across the given month keys, oldest first.
export function cashFlowSeries(
  invoices: Invoice[],
  expenses: Expense[],
  monthKeys: string[],
): CashFlowPoint[] {
  return monthKeys.map((key) => ({
    key,
    inCents: collectedInMonth(invoices, key),
    outCents: expensesInMonth(expenses, key),
  }))
}

export interface CategoryTotal {
  category: ExpenseCategory
  cents: number
}

export function expensesByCategory(expenses: Expense[]): CategoryTotal[] {
  const totals = new Map<ExpenseCategory, number>()
  for (const expense of expenses) {
    totals.set(expense.category, (totals.get(expense.category) ?? 0) + expense.amountCents)
  }
  return [...totals.entries()]
    .map(([category, cents]) => ({ category, cents }))
    .sort((a, b) => b.cents - a.cents)
}

// Expense totals per month for a single category (used by the bar chart).
export function categoryByMonth(
  expenses: Expense[],
  category: ExpenseCategory,
  monthKeys: string[],
): number[] {
  return monthKeys.map((key) =>
    sumCents(
      expenses
        .filter((expense) => expense.category === category && monthKey(expense.date) === key)
        .map((expense) => expense.amountCents),
    ),
  )
}

// --- Profit & loss (accrual: revenue recognised at issue date) ------------

export interface ProfitLossRow {
  key: string
  revenueCents: number
  taxCents: number
  expenseCents: number
  netCents: number
}

// Revenue recognised in a month = totals of non-draft invoices issued that
// month. Draft invoices are excluded because they have not been sent.
function revenueInMonth(invoices: Invoice[], key: string): number {
  return sumCents(
    invoices
      .filter(
        (invoice) =>
          invoice.status !== 'draft' && monthKey(invoice.issueDate) === key,
      )
      .map((invoice) => subtotalCents(invoice.lineItems)),
  )
}

function taxInMonth(invoices: Invoice[], key: string): number {
  return sumCents(
    invoices
      .filter(
        (invoice) =>
          invoice.status !== 'draft' && monthKey(invoice.issueDate) === key,
      )
      .map(invoiceTaxCents),
  )
}

export function profitLossRows(
  invoices: Invoice[],
  expenses: Expense[],
  monthKeys: string[],
): ProfitLossRow[] {
  return monthKeys.map((key) => {
    const revenueCents = revenueInMonth(invoices, key)
    const taxCollected = taxInMonth(invoices, key)
    const expenseCents = expensesInMonth(expenses, key)
    return {
      key,
      revenueCents,
      taxCents: taxCollected,
      expenseCents,
      netCents: revenueCents - expenseCents,
    }
  })
}

export interface ProfitLossTotals {
  revenueCents: number
  taxCents: number
  expenseCents: number
  netCents: number
}

export function sumProfitLoss(rows: ProfitLossRow[]): ProfitLossTotals {
  return rows.reduce<ProfitLossTotals>(
    (totals, row) => ({
      revenueCents: totals.revenueCents + row.revenueCents,
      taxCents: totals.taxCents + row.taxCents,
      expenseCents: totals.expenseCents + row.expenseCents,
      netCents: totals.netCents + row.netCents,
    }),
    { revenueCents: 0, taxCents: 0, expenseCents: 0, netCents: 0 },
  )
}

// --- Per-client rollups ----------------------------------------------------

export interface ClientSummary {
  client: Client
  invoiceCount: number
  billedCents: number
  outstandingCents: number
}

export function clientSummaries(
  clients: Client[],
  invoices: Invoice[],
  today: ISODate,
): ClientSummary[] {
  return clients
    .map((client) => {
      const own = invoices.filter((invoice) => invoice.clientId === client.id)
      const outstanding = own.filter((invoice) => {
        const status = effectiveStatus(invoice, today)
        return status === 'sent' || status === 'overdue'
      })
      return {
        client,
        invoiceCount: own.length,
        billedCents: sumCents(own.map(invoiceTotalCents)),
        outstandingCents: sumCents(outstanding.map(invoiceTotalCents)),
      }
    })
    .sort((a, b) => b.billedCents - a.billedCents)
}
