// Core domain model for LedgerFlow.
// All monetary values are stored as integer cents to avoid float drift.

export type ISODate = string // 'YYYY-MM-DD'

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue'

// The status persisted on an invoice. `overdue` is derived at read time and is
// therefore never stored directly.
export type StoredInvoiceStatus = 'draft' | 'sent' | 'paid'

export type ExpenseCategory =
  | 'Software'
  | 'Hardware'
  | 'Office'
  | 'Travel'
  | 'Marketing'
  | 'Contractors'
  | 'Fees'
  | 'Other'

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Software',
  'Hardware',
  'Office',
  'Travel',
  'Marketing',
  'Contractors',
  'Fees',
  'Other',
]

export interface Client {
  id: string
  name: string
  contactName: string
  email: string
  phone: string
  address: string
  city: string
  color: string
  createdAt: ISODate
}

export interface LineItem {
  id: string
  description: string
  quantity: number
  unitCents: number
}

export interface Invoice {
  id: string
  number: string
  clientId: string
  issueDate: ISODate
  dueDate: ISODate
  status: StoredInvoiceStatus
  paidDate: ISODate | null
  lineItems: LineItem[]
  taxRatePct: number
  notes: string
}

export interface Expense {
  id: string
  date: ISODate
  vendor: string
  category: ExpenseCategory
  amountCents: number
  note: string
  hasReceipt: boolean
}

export interface PaymentMethod {
  id: string
  label: string
  detail: string
  enabled: boolean
}

export interface Settings {
  businessName: string
  ownerName: string
  email: string
  phone: string
  address: string
  city: string
  currency: string
  defaultTaxRatePct: number
  invoicePrefix: string
  nextInvoiceSeq: number
  paymentTermsDays: number
  paymentMethods: PaymentMethod[]
}

export interface WorkspaceData {
  clients: Client[]
  invoices: Invoice[]
  expenses: Expense[]
  settings: Settings
}
