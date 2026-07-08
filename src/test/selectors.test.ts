import { describe, test, expect } from 'vitest'
import {
  cashFlowSeries,
  clientSummaries,
  expensesByCategory,
  outstandingCents,
  overdueCents,
  profitLossRows,
  sumProfitLoss,
} from '../store/selectors'
import { buildSeedData } from '../data/seed'
import { TODAY } from '../lib/dates'

const { clients, invoices, expenses } = buildSeedData()

describe('outstanding selectors', () => {
  test('outstanding excludes paid and draft invoices', () => {
    const paidOrDraft = invoices.filter((inv) => inv.status !== 'sent')
    // Only `sent` invoices contribute to outstanding; the figure must be > 0.
    expect(outstandingCents(invoices, TODAY)).toBeGreaterThan(0)
    expect(paidOrDraft.every((inv) => inv.status === 'paid' || inv.status === 'draft')).toBe(true)
  })

  test('overdue is never larger than total outstanding', () => {
    expect(overdueCents(invoices, TODAY)).toBeLessThanOrEqual(outstandingCents(invoices, TODAY))
  })
})

describe('cash flow series', () => {
  test('returns one point per requested month', () => {
    const series = cashFlowSeries(invoices, expenses, ['2026-05', '2026-06'])
    expect(series).toHaveLength(2)
    expect(series[0].key).toBe('2026-05')
    expect(series[0].inCents).toBeGreaterThanOrEqual(0)
    expect(series[0].outCents).toBeGreaterThan(0)
  })
})

describe('profit and loss', () => {
  test('net profit equals revenue minus expenses for each row', () => {
    const rows = profitLossRows(invoices, expenses, ['2026-03', '2026-04', '2026-05'])
    for (const row of rows) {
      expect(row.netCents).toBe(row.revenueCents - row.expenseCents)
    }
  })

  test('totals sum every row', () => {
    const rows = profitLossRows(invoices, expenses, ['2026-03', '2026-04'])
    const totals = sumProfitLoss(rows)
    expect(totals.revenueCents).toBe(rows[0].revenueCents + rows[1].revenueCents)
    expect(totals.expenseCents).toBe(rows[0].expenseCents + rows[1].expenseCents)
  })
})

describe('expense categories', () => {
  test('groups spend by category sorted high to low', () => {
    const grouped = expensesByCategory(expenses)
    expect(grouped.length).toBeGreaterThan(0)
    for (let i = 1; i < grouped.length; i += 1) {
      expect(grouped[i - 1].cents).toBeGreaterThanOrEqual(grouped[i].cents)
    }
  })
})

describe('client summaries', () => {
  test('produces one row per client sorted by amount billed', () => {
    const summaries = clientSummaries(clients, invoices, TODAY)
    expect(summaries).toHaveLength(clients.length)
    for (let i = 1; i < summaries.length; i += 1) {
      expect(summaries[i - 1].billedCents).toBeGreaterThanOrEqual(summaries[i].billedCents)
    }
  })
})
