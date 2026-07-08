import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/store'
import type { NewClient } from '../store/store'
import { SERIES_PALETTE } from '../lib/categoryColors'
import { clientSummaries } from '../store/selectors'
import { TODAY } from '../lib/dates'
import { formatCents } from '../lib/money'
import { ClientDot } from '../components/ClientDot'
import { Modal } from '../components/Modal'

export function ClientsPage() {
  const store = useStore()
  const navigate = useNavigate()
  const [showAdd, setShowAdd] = useState(false)

  const summaries = useMemo(
    () => clientSummaries(store.clients, store.invoices, TODAY),
    [store.clients, store.invoices],
  )

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Clients</h1>
          <div className="sub">{store.clients.length} clients</div>
        </div>
        <div className="page-head-actions">
          <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
            + Add client
          </button>
        </div>
      </div>

      <div className="client-cards">
        {summaries.map((summary) => (
          <div
            key={summary.client.id}
            className="client-card"
            onClick={() => navigate(`/clients/${summary.client.id}`)}
          >
            <div className="cc-top">
              <ClientDot name={summary.client.name} color={summary.client.color} size={40} />
              <div>
                <div className="cc-name">{summary.client.name}</div>
                <div className="cc-contact">{summary.client.contactName}</div>
                <div className="cc-contact">{summary.invoiceCount} invoices</div>
              </div>
            </div>
            <div className="cc-stats">
              <div className="cc-stat">
                <span>Billed</span>
                <b>{formatCents(summary.billedCents)}</b>
              </div>
              <div className="cc-stat">
                <span>Outstanding</span>
                <b>{formatCents(summary.outstandingCents)}</b>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showAdd ? <AddClientModal onClose={() => setShowAdd(false)} /> : null}
    </>
  )
}

interface AddClientModalProps {
  onClose: () => void
}

function AddClientModal({ onClose }: AddClientModalProps) {
  const store = useStore()
  const [name, setName] = useState('')
  const [contactName, setContactName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')

  const canSave = name.trim() !== ''

  function handleSave() {
    if (!canSave) {
      return
    }
    const color = SERIES_PALETTE[store.clients.length % SERIES_PALETTE.length]
    const draft: NewClient = {
      name: name.trim(),
      contactName: contactName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
      color,
    }
    store.addClient(draft)
    onClose()
  }

  return (
    <Modal
      title="Add client"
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
          <label className="field-label">Name</label>
          <input
            className="input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Atlas Fintech"
          />
        </div>
        <div className="field">
          <label className="field-label">Contact name</label>
          <input
            className="input"
            value={contactName}
            onChange={(event) => setContactName(event.target.value)}
          />
        </div>
        <div className="field">
          <label className="field-label">Email</label>
          <input
            className="input"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <div className="field">
          <label className="field-label">Phone</label>
          <input
            className="input"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </div>
        <div className="field">
          <label className="field-label">Address</label>
          <input
            className="input"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
          />
        </div>
        <div className="field">
          <label className="field-label">City</label>
          <input
            className="input"
            value={city}
            onChange={(event) => setCity(event.target.value)}
          />
        </div>
      </div>
    </Modal>
  )
}
