export type TabKey = 'invoices' | 'clients' | 'revenue' | 'settings'

interface TabBarProps {
  active: TabKey
  onChange: (tab: TabKey) => void
}

const TABS: { key: TabKey; icon: string; label: string }[] = [
  { key: 'invoices', icon: '🧾', label: 'Invoices' },
  { key: 'clients', icon: '👥', label: 'Clients' },
  { key: 'revenue', icon: '📊', label: 'Revenue' },
  { key: 'settings', icon: '⚙️', label: 'Settings' },
]

export function TabBar({ active, onChange }: TabBarProps) {
  return (
    <nav className="tabbar">
      {TABS.map((tab) => (
        <button
          key={tab.key}
          className={`tab${active === tab.key ? ' active' : ''}`}
          onClick={() => onChange(tab.key)}
          aria-current={active === tab.key ? 'page' : undefined}
        >
          <span className="ic">{tab.icon}</span>
          {tab.label}
        </button>
      ))}
    </nav>
  )
}
