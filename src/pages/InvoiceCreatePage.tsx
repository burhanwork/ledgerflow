import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore, type InvoiceDraft } from '../store/store'
import { createId } from '../lib/id'
import { TODAY, addDays } from '../lib/dates'
import {
  centsToInputValue,
  formatCents,
  parseCents,
  sumCents,
  taxCents,
} from '../lib/money'

interface DraftLine {
  id: string
  description: string
  quantity: number
  unitCents: number
}

function blankLine(): DraftLine {
  return { id: createId('li'), description: '', quantity: 1, unitCents: 0 }
}

export function InvoiceCreatePage() {
  const store = useStore()
  const navigate = useNavigate()

  const [clientId, setClientId] = useState('')
  const [issueDate, setIssueDate] = useState(TODAY)
  const [dueDate, setDueDate] = useState(() =>
    addDays(TODAY, store.settings.paymentTermsDays),
  )
  const [taxRatePct, setTaxRatePct] = useState(store.settings.defaultTaxRatePct)
  const [notes, setNotes] = useState('')
  const [lines, setLines] = useState<DraftLine[]>(() => [blankLine()])
  const [showErrors, setShowErrors] = useState(false)

  const subtotal = useMemo(
    () => sumCents(lines.map((line) => line.quantity * line.unitCents)),
    [lines],
  )
  const tax = taxCents(subtotal, taxRatePct)
  const total = subtotal + tax

  const filledLines = useMemo(
    () => lines.filter((line) => line.description.trim() !== '' && line.unitCents > 0),
    [lines],
  )

  const problems = useMemo(() => {
    const list: string[] = []
    if (!clientId) {
      list.push('choose a client')
    }
    if (filledLines.length === 0) {
      list.push('add at least one line item with a description and amount')
    }
    return list
  }, [clientId, filledLines])

  const isValid = problems.length === 0

  function updateLine(id: string, patch: Partial<DraftLine>) {
    setLines((prev) =>
      prev.map((line) => (line.id === id ? { ...line, ...patch } : line)),
    )
  }

  function removeLine(id: string) {
    setLines((prev) => (prev.length === 1 ? prev : prev.filter((line) => line.id !== id)))
  }

  function addLine() {
    setLines((prev) => [...prev, blankLine()])
  }

  function save(status: 'draft' | 'sent') {
    if (!isValid) {
      setShowErrors(true)
      return
    }
    const draft: InvoiceDraft = {
      clientId,
      issueDate,
      dueDate,
      status,
      paidDate: null,
      lineItems: filledLines,
      taxRatePct,
      notes: notes.trim(),
    }
    const created = store.addInvoice(draft)
    navigate(`/invoices/${created.id}`)
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>New invoice</h1>
          <div className="sub">This will be {store.peekNextInvoiceNumber()}</div>
        </div>
        <div className="page-head-actions">
          <Link className="btn btn-ghost" to="/invoices">
            Cancel
          </Link>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>Invoice details</h3>
        </div>
        <div className="card-pad">
          <div className="form-grid">
            <label className="field">
              <span className="field-label">Client</span>
              <select
                className="select"
                value={clientId}
                onChange={(event) => setClientId(event.target.value)}
              >
                <option value="" disabled>
                  Select a client…
                </option>
                {store.clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field-label">Tax rate (%)</span>
              <input
                className="input"
                type="number"
                step="0.1"
                min="0"
                value={taxRatePct}
                onChange={(event) => setTaxRatePct(Number(event.target.value) || 0)}
              />
            </label>
            <label className="field">
              <span className="field-label">Issue date</span>
              <input
                className="input"
                type="date"
                value={issueDate}
                onChange={(event) => setIssueDate(event.target.value)}
              />
            </label>
            <label className="field">
              <span className="field-label">Due date</span>
              <input
                className="input"
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
              />
            </label>
          </div>
          <label className="field" style={{ marginTop: 16 }}>
            <span className="field-label">Notes</span>
            <textarea
              className="textarea"
              placeholder="Payment instructions, thank-you note, terms…"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
          </label>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <h3>Line items</h3>
          <button className="btn btn-subtle btn-sm" onClick={addLine}>
            + Add line
          </button>
        </div>
        <div className="card-pad">
          <div className="li-editor-head">
            <span>Description</span>
            <span>Qty</span>
            <span>Unit price</span>
            <span>Amount</span>
            <span />
          </div>

          {lines.map((line) => (
            <div className="li-editor" key={line.id}>
              <input
                className="input"
                placeholder="e.g. Website design"
                value={line.description}
                onChange={(event) =>
                  updateLine(line.id, { description: event.target.value })
                }
              />
              <input
                className="input right"
                type="number"
                min="1"
                value={line.quantity}
                onChange={(event) =>
                  updateLine(line.id, {
                    quantity: Math.max(1, Math.floor(Number(event.target.value) || 1)),
                  })
                }
              />
              <input
                className="input right"
                inputMode="decimal"
                value={centsToInputValue(line.unitCents)}
                onChange={(event) =>
                  updateLine(line.id, { unitCents: parseCents(event.target.value) })
                }
              />
              <span className="li-line-total">
                {formatCents(line.quantity * line.unitCents)}
              </span>
              <button
                className="li-remove"
                onClick={() => removeLine(line.id)}
                disabled={lines.length === 1}
                aria-label="Remove line"
              >
                ×
              </button>
            </div>
          ))}

          <div className="totals-panel" style={{ marginTop: 18 }}>
            <div className="tp-row">
              <span>Subtotal</span>
              <span className="num">{formatCents(subtotal)}</span>
            </div>
            <div className="tp-row">
              <span>Tax ({taxRatePct}%)</span>
              <span className="num">{formatCents(tax)}</span>
            </div>
            <div className="tp-row grand">
              <span>Total</span>
              <span className="num">{formatCents(total)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="toolbar" style={{ marginTop: 18 }}>
        {showErrors && !isValid ? (
          <span className="field-hint" style={{ color: 'var(--danger)' }}>
            Please {problems.join(' and ')}.
          </span>
        ) : (
          <span className="field-hint">
            Draft invoices aren't sent — you can send them later.
          </span>
        )}
        <span className="spacer" />
        <button className="btn btn-ghost" onClick={() => save('draft')} disabled={!isValid}>
          Save as draft
        </button>
        <button className="btn btn-primary" onClick={() => save('sent')} disabled={!isValid}>
          Save &amp; send
        </button>
      </div>
    </div>
  )
}
