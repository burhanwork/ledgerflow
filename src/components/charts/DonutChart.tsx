import { formatCents } from '../../lib/money'

export interface DonutSlice {
  label: string
  cents: number
  color: string
}

interface DonutChartProps {
  slices: DonutSlice[]
  centerLabel?: string
  size?: number
}

const STROKE = 26

// Donut chart drawn with stroke-dasharray arcs on stacked circles, plus a
// legend listing each slice and its share.
export function DonutChart({ slices, centerLabel = 'Total', size = 180 }: DonutChartProps) {
  const total = slices.reduce((sum, slice) => sum + slice.cents, 0)
  const radius = (size - STROKE) / 2
  const circumference = 2 * Math.PI * radius
  const center = size / 2

  let offset = 0
  const arcs = slices.map((slice) => {
    const fraction = total > 0 ? slice.cents / total : 0
    const dash = fraction * circumference
    const arc = {
      color: slice.color,
      dashArray: `${dash} ${circumference - dash}`,
      dashOffset: -offset,
    }
    offset += dash
    return arc
  })

  return (
    <div style={{ display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Expenses by category">
        <g transform={`rotate(-90 ${center} ${center})`}>
          <circle
            className="donut-track"
            cx={center}
            cy={center}
            r={radius}
            stroke="var(--line)"
            strokeWidth={STROKE}
          />
          {arcs.map((arc, index) => (
            <circle
              key={slices[index].label}
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={arc.color}
              strokeWidth={STROKE}
              strokeDasharray={arc.dashArray}
              strokeDashoffset={arc.dashOffset}
            />
          ))}
        </g>
        <text className="donut-center-value" x={center} y={center - 2}>
          {formatCents(total)}
        </text>
        <text className="donut-center-label" x={center} y={center + 16}>
          {centerLabel}
        </text>
      </svg>

      <div className="donut-legend">
        {slices.map((slice) => (
          <div className="donut-legend-row" key={slice.label}>
            <span className="dot" style={{ background: slice.color }} />
            <span className="lg-label">{slice.label}</span>
            <span className="lg-value">{formatCents(slice.cents)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
