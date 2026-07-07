import type { InvoiceStatus } from '../data/mock'

interface StatusPillProps {
  status: InvoiceStatus
  label?: string
}

export function StatusPill({ status, label }: StatusPillProps) {
  return <span className={`pill ${status}`}>{label ?? status.toUpperCase()}</span>
}
