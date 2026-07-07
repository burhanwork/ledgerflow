import { revenueKpis, monthlyCollected, topClients } from '../data/mock'
import { formatCurrency } from '../data/totals'

export function RevenueScreen() {
  return (
    <div className="screen">
      <div className="toprow">
        <h1>Revenue</h1>
        <button className="fchip on" style={{ fontSize: 11 }}>
          2026 ▾
        </button>
      </div>

      <div className="kpis">
        {revenueKpis.map((kpi) => (
          <div className="kpi" key={kpi.label}>
            <b>{kpi.value}</b>
            <span>
              {kpi.label} · <span className={kpi.trend}>{kpi.delta}</span>
            </span>
          </div>
        ))}
      </div>

      <div className="chart">
        <b>Monthly collected</b>
        <div className="bars">
          {monthlyCollected.map((point) => (
            <div
              key={point.month}
              className={`bar2${point.hot ? ' hot' : ''}`}
              style={{ height: `${point.value}%` }}
            />
          ))}
        </div>
        <div className="bl">
          {monthlyCollected.map((point) => (
            <span key={point.month}>{point.month}</span>
          ))}
        </div>
      </div>

      <div className="sechead">
        <b>Top clients</b>
        <a href="#">All</a>
      </div>

      {topClients.map((client) => (
        <div className="inv" key={client.name}>
          <div className="logo" style={{ background: client.color }}>
            {client.initials}
          </div>
          <div className="info">
            <b>{client.name}</b>
            <span>{client.meta}</span>
          </div>
          <div className="amt">
            <b>{formatCurrency(client.total)}</b>
          </div>
        </div>
      ))}
    </div>
  )
}
