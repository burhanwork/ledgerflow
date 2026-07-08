import { useMemo, useState } from 'react'
import { useStore } from '../store/store'
import type { NewExpense } from '../store/store'
import { EXPENSE_CATEGORIES, type ExpenseCategory } from '../data/types'
import { formatCents, parseCents, sumCents } from '../lib/money'
import { TODAY, monthLabel, recentMonthKeys } from '../lib/dates'
import { categoryByMonth, expensesByCategory } from '../store/selectors'
import { CATEGORY_COLORS } from '../lib/categoryColors'
import { BarChart, type BarSeries } from '../components/charts/BarChart'
import { Modal } from '../components/Modal'
import { EmptyState } from '../components/EmptyState'

type CategoryFilter = 'All' | ExpenseCategory

export function ExpensesPage() {
  const store = useStore()
  const [showAdd, setShowAdd] = useState(false)
  const [filter, setFilter] = useState<CategoryFilter>('All')

  const totalCents = useMemo(
    () => sumCents(store.expenses.map((expense) => expense.amountCents)),
    [store.expenses],
  )

  const months = useMemo(() => recentMonthKeys(TODAY, 6), [])
  const monthLabels = useMemo(() => months.map((key) => monthLabel(key).split(' ')[0]), [months])

  const categoryTotals = useMemo(() => expensesByCategory(store.expenses), [store.expenses])

  const series: BarSeries[] = useMemo(
    () =>
      categoryTotals.map((entry) => ({
        label: entry.category,
        color: CATEGORY_COLORS[entry.category],
        values: categoryByMonth(store.expenses, entry.category, months),
      })),
    [categoryTotals, store.expenses, months],
  )

  const filtered = useMemo(() => {
    const rows = filter === 'All' ? store.expenses : store.expenses.filter((e) => e.category === filter)
    return [...rows].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
  }, [store.expenses, filter])

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Expenses</h1>
          <div className="sub">
            {formatCents(totalCents)} spent across {store.expenses.length} expenses
          </div>
        </div>
        <div className="page-head-actions">
          <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
            + Add expense
          </button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <div>
            <h3>Monthly spend by category</h3>
            <div className="sub">Last 6 months</div>
          </div>
          <div className="chart-legend">
            {categoryTotals.map((entry) => (
              <span key={entry.category}>
                <span className="dot" style={{ background: CATEGORY_COLORS[entry.category] }} />
                {entry.category}
              </span>
            ))}
          </div>
        </div>
        <div className="card-pad">
          <BarChart months={monthLabels} series={series} />
        </div>
      </div>

      <div className="chip-row" style={{ marginBottom: 16 }}>
        <span className={`chip ${filter === 'All' ? 'on' : ''}`} onClick={() => setFilter('All')}>
          All
        </span>
        {EXPENSE_CATEGORIES.map((category) => (
          <span
            key={category}
            className={`chip ${filter === category ? 'on' : ''}`}
            onClick={() => setFilter(category)}
          >
            {category}
          </span>
        ))}
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <EmptyState icon="💳" title="No expenses" />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Vendor</th>
                  <th>Category</th>
                  <th>Note</th>
                  <th>Receipt</th>
                  <th className="right">Amount</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((expense) => (
                  <tr key={expense.id}>
                    <td>{expense.date}</td>
                    <td>{expense.vendor}</td>
                    <td>
                      <span
                        style={{
                          display: 'inline-block',
                          width: 8,
                          height: 8,
                          borderRadius: 999,
                          marginRight: 8,
                          background: CATEGORY_COLORS[expense.category],
                        }}
                      />
                      {expense.category}
                    </td>
                    <td>{expense.note}</td>
                    <td>
                      {expense.hasReceipt ? (
                        <span style={{ color: 'var(--brand)' }}>✓</span>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td className="strong right">{formatCents(expense.amountCents)}</td>
                    <td>
                      <button
                        className="btn btn-icon"
                        onClick={() => store.deleteExpense(expense.id)}
                        aria-label="Delete expense"
                      >
                        🗑
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAdd ? <AddExpenseModal onClose={() => setShowAdd(false)} /> : null}
    </>
  )
}

interface AddExpenseModalProps {
  onClose: () => void
}

function AddExpenseModal({ onClose }: AddExpenseModalProps) {
  const store = useStore()
  const [date, setDate] = useState(TODAY)
  const [vendor, setVendor] = useState('')
  const [category, setCategory] = useState<ExpenseCategory>(EXPENSE_CATEGORIES[0])
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [hasReceipt, setHasReceipt] = useState(false)

  const amountCents = parseCents(amount)
  const canSave = vendor.trim() !== '' && amountCents > 0

  function handleSave() {
    if (!canSave) {
      return
    }
    const draft: NewExpense = {
      date,
      vendor: vendor.trim(),
      category,
      amountCents,
      note: note.trim(),
      hasReceipt,
    }
    store.addExpense(draft)
    onClose()
  }

  return (
    <Modal
      title="Add expense"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled={!canSave} onClick={handleSave}>
            Save
          </button>
        </>
      }
    >
      <div className="form-grid">
        <div className="field">
          <label className="field-label">Date</label>
          <input
            type="date"
            className="input"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </div>
        <div className="field">
          <label className="field-label">Vendor</label>
          <input
            className="input"
            value={vendor}
            onChange={(event) => setVendor(event.target.value)}
            placeholder="Acme Supplies"
          />
        </div>
        <div className="field">
          <label className="field-label">Category</label>
          <select
            className="select"
            value={category}
            onChange={(event) => setCategory(event.target.value as ExpenseCategory)}
          >
            {EXPENSE_CATEGORIES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="field-label">Amount</label>
          <input
            className="input right"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="0.00"
          />
        </div>
        <div className="field">
          <label className="field-label">Note</label>
          <input
            className="input"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Optional"
          />
        </div>
        <div className="field">
          <label className="field-label">Receipt</label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
            <input
              type="checkbox"
              checked={hasReceipt}
              onChange={(event) => setHasReceipt(event.target.checked)}
            />
            Receipt attached
          </label>
        </div>
      </div>
    </Modal>
  )
}
