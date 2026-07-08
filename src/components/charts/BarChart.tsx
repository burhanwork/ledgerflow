import { useState } from 'react'
import { formatCents, formatCentsCompact } from '../../lib/money'

export interface BarSeries {
  label: string
  color: string
  values: number[]
}

interface BarChartProps {
  months: string[]
  series: BarSeries[]
  height?: number
}

const W = 720
const PAD_X = 44
const PAD_TOP = 16
const PAD_BOTTOM = 30
const GRID_LINES = 4

// Stacked bar chart: one column per month, segmented by series (category).
export function BarChart({ months, series, height = 240 }: BarChartProps) {
  const [hover, setHover] = useState<{ month: number; x: number; y: number } | null>(null)

  const innerW = W - PAD_X * 2
  const innerH = height - PAD_TOP - PAD_BOTTOM

  const monthTotals = months.map((_, monthIndex) =>
    series.reduce((sum, entry) => sum + (entry.values[monthIndex] ?? 0), 0),
  )
  const maxValue = Math.max(1, ...monthTotals)

  const slot = innerW / months.length
  const barWidth = Math.min(46, slot * 0.62)
  const scaleY = (cents: number) => (cents / maxValue) * innerH

  const gridValues = Array.from({ length: GRID_LINES + 1 }, (_, index) =>
    Math.round((maxValue / GRID_LINES) * index),
  )

  return (
    <div className="chart-frame">
      <svg
        className="chart-svg"
        viewBox={`0 0 ${W} ${height}`}
        role="img"
        aria-label="Monthly expenses by category"
      >
        {gridValues.map((value) => {
          const yPos = PAD_TOP + innerH - scaleY(value)
          return (
            <g key={value}>
              <line className="chart-grid-line" x1={PAD_X} x2={W - PAD_X} y1={yPos} y2={yPos} />
              <text className="chart-axis-label" x={PAD_X - 8} y={yPos + 3} textAnchor="end">
                {formatCentsCompact(value)}
              </text>
            </g>
          )
        })}

        {months.map((month, monthIndex) => {
          const cx = PAD_X + slot * monthIndex + slot / 2
          let stackTop = PAD_TOP + innerH
          return (
            <g key={month}>
              {series.map((entry) => {
                const value = entry.values[monthIndex] ?? 0
                const segHeight = scaleY(value)
                stackTop -= segHeight
                return (
                  <rect
                    key={entry.label}
                    className="bar-rect"
                    x={cx - barWidth / 2}
                    y={stackTop}
                    width={barWidth}
                    height={Math.max(0, segHeight)}
                    fill={entry.color}
                    rx={2}
                  />
                )
              })}
              <rect
                x={cx - slot / 2}
                y={PAD_TOP}
                width={slot}
                height={innerH}
                fill="transparent"
                onMouseEnter={() =>
                  setHover({
                    month: monthIndex,
                    x: (cx / W) * 100,
                    y: ((PAD_TOP + innerH - scaleY(monthTotals[monthIndex])) / height) * 100,
                  })
                }
                onMouseLeave={() => setHover(null)}
              />
              <text className="chart-axis-label" x={cx} y={height - 10} textAnchor="middle">
                {month}
              </text>
            </g>
          )
        })}
      </svg>

      {hover ? (
        <div className="chart-tooltip" style={{ left: `${hover.x}%`, top: `${hover.y}%` }}>
          <div className="tt-row">{months[hover.month]}</div>
          <div className="tt-row">{formatCents(monthTotals[hover.month])}</div>
        </div>
      ) : null}
    </div>
  )
}
