import { useState } from 'react'
import { useStore } from '../store/store'
import type { PaymentMethod, Settings } from '../data/types'

type SettingsTab = 'profile' | 'tax' | 'numbering' | 'payments'

const SAVED_MESSAGE_MS = 2000

const CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AUD']

const NAV_ITEMS: { tab: SettingsTab; label: string }[] = [
  { tab: 'profile', label: 'Business profile' },
  { tab: 'tax', label: 'Tax & currency' },
  { tab: 'numbering', label: 'Invoice numbering' },
  { tab: 'payments', label: 'Payment methods' },
]

export function SettingsPage() {
  const store = useStore()
  const [form, setForm] = useState<Settings>(store.settings)
  const [tab, setTab] = useState<SettingsTab>('profile')
  const [saved, setSaved] = useState(false)

  function handleSave() {
    store.updateSettings(form)
    setSaved(true)
    setTimeout(() => setSaved(false), SAVED_MESSAGE_MS)
  }

  function togglePaymentMethod(id: string) {
    setForm((f) => ({
      ...f,
      paymentMethods: f.paymentMethods.map((method) =>
        method.id === id ? { ...method, enabled: !method.enabled } : method,
      ),
    }))
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Settings</h1>
          <div className="sub">Manage your workspace</div>
        </div>
        <div className="page-head-actions">
          {saved && <span className="field-hint">Saved ✓</span>}
          <button className="btn btn-primary" onClick={handleSave}>
            Save
          </button>
        </div>
      </div>

      <div className="settings-grid">
        <div className="settings-nav">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.tab}
              className={tab === item.tab ? 'active' : ''}
              onClick={() => setTab(item.tab)}
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="card card-pad">
          {tab === 'profile' && <ProfileForm form={form} setForm={setForm} />}
          {tab === 'tax' && <TaxForm form={form} setForm={setForm} />}
          {tab === 'numbering' && <NumberingForm form={form} setForm={setForm} />}
          {tab === 'payments' && (
            <PaymentsForm methods={form.paymentMethods} onToggle={togglePaymentMethod} />
          )}
        </div>
      </div>
    </>
  )
}

interface FormSectionProps {
  form: Settings
  setForm: (updater: (f: Settings) => Settings) => void
}

function ProfileForm({ form, setForm }: FormSectionProps) {
  return (
    <div className="form-grid">
      <div className="field">
        <label className="field-label">Business name</label>
        <input
          className="input"
          value={form.businessName}
          onChange={(e) => setForm((f) => ({ ...f, businessName: e.target.value }))}
        />
      </div>
      <div className="field">
        <label className="field-label">Owner name</label>
        <input
          className="input"
          value={form.ownerName}
          onChange={(e) => setForm((f) => ({ ...f, ownerName: e.target.value }))}
        />
      </div>
      <div className="field">
        <label className="field-label">Email</label>
        <input
          className="input"
          type="email"
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
        />
      </div>
      <div className="field">
        <label className="field-label">Phone</label>
        <input
          className="input"
          value={form.phone}
          onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
        />
      </div>
      <div className="field" style={{ gridColumn: '1 / -1' }}>
        <label className="field-label">Address</label>
        <input
          className="input"
          value={form.address}
          onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
        />
      </div>
      <div className="field" style={{ gridColumn: '1 / -1' }}>
        <label className="field-label">City</label>
        <input
          className="input"
          value={form.city}
          onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
        />
      </div>
    </div>
  )
}

function TaxForm({ form, setForm }: FormSectionProps) {
  return (
    <div className="form-grid">
      <div className="field">
        <label className="field-label">Default tax rate %</label>
        <input
          className="input"
          type="number"
          step={0.1}
          value={form.defaultTaxRatePct}
          onChange={(e) =>
            setForm((f) => ({ ...f, defaultTaxRatePct: Number(e.target.value) }))
          }
        />
      </div>
      <div className="field">
        <label className="field-label">Currency</label>
        <select
          className="select"
          value={form.currency}
          onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))}
        >
          {CURRENCIES.map((currency) => (
            <option key={currency} value={currency}>
              {currency}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label className="field-label">Payment terms (days)</label>
        <input
          className="input"
          type="number"
          value={form.paymentTermsDays}
          onChange={(e) =>
            setForm((f) => ({ ...f, paymentTermsDays: Number(e.target.value) }))
          }
        />
      </div>
    </div>
  )
}

function NumberingForm({ form, setForm }: FormSectionProps) {
  const preview = `${form.invoicePrefix}${String(form.nextInvoiceSeq).padStart(4, '0')}`

  return (
    <div className="form-grid">
      <div className="field">
        <label className="field-label">Invoice prefix</label>
        <input
          className="input"
          value={form.invoicePrefix}
          onChange={(e) => setForm((f) => ({ ...f, invoicePrefix: e.target.value }))}
        />
      </div>
      <div className="field">
        <label className="field-label">Next invoice number</label>
        <input
          className="input"
          type="number"
          value={form.nextInvoiceSeq}
          onChange={(e) =>
            setForm((f) => ({ ...f, nextInvoiceSeq: Number(e.target.value) }))
          }
        />
      </div>
      <div className="field-hint" style={{ gridColumn: '1 / -1' }}>
        Next invoice will be {preview}
      </div>
    </div>
  )
}

interface PaymentsFormProps {
  methods: PaymentMethod[]
  onToggle: (id: string) => void
}

function PaymentsForm({ methods, onToggle }: PaymentsFormProps) {
  return (
    <div>
      {methods.map((method) => (
        <div className="pm-row" key={method.id}>
          <div className="pm-info">
            <b>{method.label}</b>
            <span>{method.detail}</span>
          </div>
          <div
            className={`switch${method.enabled ? ' on' : ''}`}
            onClick={() => onToggle(method.id)}
            role="switch"
            aria-checked={method.enabled}
            tabIndex={0}
          />
        </div>
      ))}
    </div>
  )
}
