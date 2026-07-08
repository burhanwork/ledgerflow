import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type {
  Client,
  Expense,
  Invoice,
  Settings,
  WorkspaceData,
} from '../data/types'
import { createId } from '../lib/id'
import { loadWorkspace, saveWorkspace } from './persistence'

export type NewClient = Omit<Client, 'id' | 'createdAt'>
export type NewExpense = Omit<Expense, 'id'>
// A draft invoice carries everything except the identity fields the store owns.
export type InvoiceDraft = Omit<Invoice, 'id' | 'number'>

interface StoreValue extends WorkspaceData {
  addInvoice: (draft: InvoiceDraft) => Invoice
  updateInvoice: (id: string, draft: InvoiceDraft) => void
  deleteInvoice: (id: string) => void
  markInvoicePaid: (id: string, paidDate: string) => void
  markInvoiceSent: (id: string) => void
  addClient: (client: NewClient) => Client
  updateClient: (id: string, client: NewClient) => void
  deleteClient: (id: string) => void
  addExpense: (expense: NewExpense) => Expense
  deleteExpense: (id: string) => void
  updateSettings: (settings: Settings) => void
  peekNextInvoiceNumber: () => string
}

const StoreContext = createContext<StoreValue | null>(null)

function formatInvoiceNumber(settings: Settings, seq: number): string {
  return `${settings.invoicePrefix}${String(seq).padStart(4, '0')}`
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<WorkspaceData>(() => loadWorkspace())

  // Persist on every change. A ref guards the very first render so we don't
  // immediately rewrite what we just loaded.
  const hydrated = useRef(false)
  useEffect(() => {
    if (!hydrated.current) {
      hydrated.current = true
      return
    }
    saveWorkspace(data)
  }, [data])

  const addInvoice = useCallback((draft: InvoiceDraft): Invoice => {
    let created: Invoice | null = null
    setData((prev) => {
      const seq = prev.settings.nextInvoiceSeq
      created = {
        ...draft,
        id: createId('inv'),
        number: formatInvoiceNumber(prev.settings, seq),
      }
      return {
        ...prev,
        invoices: [created, ...prev.invoices],
        settings: { ...prev.settings, nextInvoiceSeq: seq + 1 },
      }
    })
    // `created` is assigned synchronously inside the updater above.
    return created as unknown as Invoice
  }, [])

  const updateInvoice = useCallback((id: string, draft: InvoiceDraft) => {
    setData((prev) => ({
      ...prev,
      invoices: prev.invoices.map((invoice) =>
        invoice.id === id ? { ...invoice, ...draft } : invoice,
      ),
    }))
  }, [])

  const deleteInvoice = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      invoices: prev.invoices.filter((invoice) => invoice.id !== id),
    }))
  }, [])

  const markInvoicePaid = useCallback((id: string, paidDate: string) => {
    setData((prev) => ({
      ...prev,
      invoices: prev.invoices.map((invoice) =>
        invoice.id === id
          ? { ...invoice, status: 'paid', paidDate }
          : invoice,
      ),
    }))
  }, [])

  const markInvoiceSent = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      invoices: prev.invoices.map((invoice) =>
        invoice.id === id
          ? { ...invoice, status: 'sent', paidDate: null }
          : invoice,
      ),
    }))
  }, [])

  const addClient = useCallback((client: NewClient): Client => {
    const created: Client = {
      ...client,
      id: createId('client'),
      createdAt: new Date().toISOString().slice(0, 10),
    }
    setData((prev) => ({ ...prev, clients: [created, ...prev.clients] }))
    return created
  }, [])

  const updateClient = useCallback((id: string, client: NewClient) => {
    setData((prev) => ({
      ...prev,
      clients: prev.clients.map((existing) =>
        existing.id === id ? { ...existing, ...client } : existing,
      ),
    }))
  }, [])

  const deleteClient = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      clients: prev.clients.filter((client) => client.id !== id),
    }))
  }, [])

  const addExpense = useCallback((expense: NewExpense): Expense => {
    const created: Expense = { ...expense, id: createId('exp') }
    setData((prev) => ({ ...prev, expenses: [created, ...prev.expenses] }))
    return created
  }, [])

  const deleteExpense = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((expense) => expense.id !== id),
    }))
  }, [])

  const updateSettings = useCallback((settings: Settings) => {
    setData((prev) => ({ ...prev, settings }))
  }, [])

  const peekNextInvoiceNumber = useCallback(
    () => formatInvoiceNumber(data.settings, data.settings.nextInvoiceSeq),
    [data.settings],
  )

  const value = useMemo<StoreValue>(
    () => ({
      ...data,
      addInvoice,
      updateInvoice,
      deleteInvoice,
      markInvoicePaid,
      markInvoiceSent,
      addClient,
      updateClient,
      deleteClient,
      addExpense,
      deleteExpense,
      updateSettings,
      peekNextInvoiceNumber,
    }),
    [
      data,
      addInvoice,
      updateInvoice,
      deleteInvoice,
      markInvoicePaid,
      markInvoiceSent,
      addClient,
      updateClient,
      deleteClient,
      addExpense,
      deleteExpense,
      updateSettings,
      peekNextInvoiceNumber,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const context = useContext(StoreContext)
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider')
  }
  return context
}
