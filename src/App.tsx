import { useState } from 'react'
import './theme.css'
import { StatusBar } from './components/StatusBar'
import { TabBar, type TabKey } from './components/TabBar'
import { InvoicesScreen } from './screens/InvoicesScreen'
import { InvoiceDetailScreen } from './screens/InvoiceDetailScreen'
import { RevenueScreen } from './screens/RevenueScreen'
import { PlaceholderScreen } from './screens/PlaceholderScreen'

export default function App() {
  const [tab, setTab] = useState<TabKey>('invoices')
  const [openInvoiceId, setOpenInvoiceId] = useState<string | null>(null)

  function handleTabChange(next: TabKey) {
    setOpenInvoiceId(null)
    setTab(next)
  }

  function renderScreen() {
    if (tab === 'invoices' && openInvoiceId) {
      return (
        <InvoiceDetailScreen
          invoiceId={openInvoiceId}
          onBack={() => setOpenInvoiceId(null)}
        />
      )
    }

    switch (tab) {
      case 'invoices':
        return <InvoicesScreen onOpenInvoice={setOpenInvoiceId} />
      case 'revenue':
        return <RevenueScreen />
      case 'clients':
        return (
          <PlaceholderScreen
            title="Clients"
            note="Client directory is coming soon."
          />
        )
      default:
        return (
          <PlaceholderScreen title="Settings" note="Workspace settings live here." />
        )
    }
  }

  return (
    <div className="phone">
      <StatusBar />
      {renderScreen()}
      <TabBar active={tab} onChange={handleTabChange} />
    </div>
  )
}
