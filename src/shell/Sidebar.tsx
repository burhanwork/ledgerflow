import { NavLink } from 'react-router-dom'

interface NavEntry {
  to: string
  label: string
  icon: string
  end?: boolean
}

const PRIMARY: NavEntry[] = [
  { to: '/', label: 'Dashboard', icon: '◱', end: true },
  { to: '/invoices', label: 'Invoices', icon: '🧾' },
  { to: '/expenses', label: 'Expenses', icon: '💳' },
  { to: '/clients', label: 'Clients', icon: '👥' },
  { to: '/reports', label: 'Reports', icon: '📈' },
]

const SECONDARY: NavEntry[] = [{ to: '/settings', label: 'Settings', icon: '⚙️' }]

function NavRow({ entry }: { entry: NavEntry }) {
  return (
    <NavLink
      to={entry.to}
      end={entry.end}
      className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
    >
      <span className="nav-ic">{entry.icon}</span>
      <span className="nav-text">{entry.label}</span>
    </NavLink>
  )
}

export function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="sidebar-mark">L</span>
        <b>LedgerFlow</b>
      </div>

      <nav className="nav">
        {PRIMARY.map((entry) => (
          <NavRow key={entry.to} entry={entry} />
        ))}
        <div className="nav-label">Workspace</div>
        {SECONDARY.map((entry) => (
          <NavRow key={entry.to} entry={entry} />
        ))}
      </nav>

      <div className="sidebar-foot">
        LedgerFlow · v1.0
        <br />
        Cash-basis demo workspace
      </div>
    </aside>
  )
}
