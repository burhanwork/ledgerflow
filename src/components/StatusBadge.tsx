import type { InvoiceStatus } from '../data/types'

interface StatusBadgeProps {
  status: InvoiceStatus
}

// Coloured pill for an invoice's effective status.
export function StatusBadge({ status }: StatusBadgeProps) {
  return <span className={`badge ${status}`}>{status}</span>
}
