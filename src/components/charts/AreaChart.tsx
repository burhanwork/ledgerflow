import { useState } from 'react'
import { formatCents, formatCentsCompact } from '../../lib/money'

export interface AreaPoint {
  label: string
  inCents: number
  outCents: number
}

interface AreaChartProps {
  points: AreaPoint[]
  height?: number
}

const W = 720
const PAD_X = 44
const PAD_TOP = 20
const PAD_BOTTOM = 32
const GRID_LINES = 4

// Cash-flow area chart: filled "money in" area with a dashed "money out" line.
// Coordinates live in a fixed viewBox and scale responsively with the container.
export function AreaChart({ points, height = 240 }: AreaChartProps) {
  const [hover, setHover] = useState<number | null>(null)

  const innerW = W - PAD_X * 2
  const innerH = height - PAD_TOP - PAD_BOTTOM
  const maxValue = Math.max(
    1,
    ...points.map((point) => Math.max(point.inCents, point.outCents)),
  )

  const stepX = points.length > 1 ? innerW / (points.length - 1) : 0
  const x = (index: number) => PAD_X + stepX * index
  const y = (cents: number) => PAD_TOP + innerH - (cents / maxValue) * innerH

  const linePath = (key: 'inCents' | 'outCents') =>
    points
      .map((point, index) => `${index === 0 ? 'M' : 'L'} ${x(index)} ${y(point[key])}`)
      .join(' ')

  const areaPath =
    `${linePath('inCents')} L ${x(points.length - 1)} ${PAD_TOP + innerH}` +
    ` L ${x(0)} ${PAD_TOP + innerH} Z`

  const gridValues = Array.from({ length: GRID_LINES + 1 }, (_, index) =>
    Math.round((maxValue / GRID_LINES) * index),
  )

  return (
    <div className="chart-frame">
      <svg
        className="chart-svg"
        viewBox={`0 0 ${W} ${height}`}
        role="img"
        aria-label="Cash flow: money in versus money out"
      >
        <defs>
          <linearGradient id="cashInGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#059669" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#059669" stopOpacity="0" />
          </linearGradient>
        </defs>

        {gridValues.map((value) => (
          <g key={value}>
            <line
              className="chart-grid-line"
              x1={PAD_X}
              x2={W - PAD_X}
              y1={y(value)}
              y2={y(value)}
            />
            <text className="chart-axis-label" x={PAD_X - 8} y={y(value) + 3} textAnchor="end">
              {formatCentsCompact(value)}
            </text>
          </g>
        ))}

        <path className="area-in" d={areaPath} />
        <path className="area-line-in" d={linePath('inCents')} />
        <path className="area-line-out" d={linePath('outCents')} />

        {points.map((point, index) => (
          <g key={point.label}>
            <circle className="chart-dot" cx={x(index)} cy={y(point.inCents)} r={3.5} />
            <text
              className="chart-axis-label"
              x={x(index)}
              y={height - 10}
              textAnchor="middle"
            >
              {point.label}
            </text>
            <rect
              x={x(index) - stepX / 2}
              y={PAD_TOP}
              width={stepX || innerW}
              height={innerH}
              fill="transparent"
              onMouseEnter={() => setHover(index)}
              onMouseLeave={() => setHover(null)}
            />
          </g>
        ))}
      </svg>

      {hover !== null ? (
        <div
          className="chart-tooltip"
          style={{
            left: `${(x(hover) / W) * 100}%`,
            top: `${(y(points[hover].inCents) / height) * 100}%`,
          }}
        >
          <div className="tt-row">{points[hover].label}</div>
          <div className="tt-row">In {formatCents(points[hover].inCents)}</div>
          <div className="tt-row">Out {formatCents(points[hover].outCents)}</div>
        </div>
      ) : null}
    </div>
  )
}
