import type { ExpenseCategory } from '../data/types'

// Shared palette so the expense donut, bar chart, and legends agree on colours.
export const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  Software: '#059669',
  Hardware: '#2563EB',
  Office: '#7C3AED',
  Travel: '#EA580C',
  Marketing: '#DB2777',
  Contractors: '#0891B2',
  Fees: '#CA8A04',
  Other: '#64748B',
}

// A neutral rotation for assigning colours to clients or ad-hoc series.
export const SERIES_PALETTE: string[] = [
  '#059669',
  '#2563EB',
  '#7C3AED',
  '#EA580C',
  '#DB2777',
  '#0891B2',
  '#CA8A04',
  '#DC2626',
  '#0D9488',
  '#4F46E5',
]
