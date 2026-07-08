import type { ISODate } from '../data/types'

// A fixed "today" anchor so the seeded demo always renders with a consistent
// mix of paid / due / overdue invoices regardless of the wall clock.
export const TODAY: ISODate = '2026-07-08'

const MS_PER_DAY = 1000 * 60 * 60 * 24

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

// Parses an ISO date string into a UTC-anchored Date to avoid timezone drift.
export function parseISO(date: ISODate): Date {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day))
}

export function toISO(date: Date): ISODate {
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  const day = String(date.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// "May 4, 2026"
export function formatDate(date: ISODate): string {
  const parsed = parseISO(date)
  return `${MONTHS_SHORT[parsed.getUTCMonth()]} ${parsed.getUTCDate()}, ${parsed.getUTCFullYear()}`
}

// "May 4" — omits the year for compact rows.
export function formatDateShort(date: ISODate): string {
  const parsed = parseISO(date)
  return `${MONTHS_SHORT[parsed.getUTCMonth()]} ${parsed.getUTCDate()}`
}

// "2026-05" grouping key.
export function monthKey(date: ISODate): string {
  return date.slice(0, 7)
}

// "May 2026" label from a "2026-05" key.
export function monthLabel(key: string): string {
  const [year, month] = key.split('-').map(Number)
  return `${MONTHS_SHORT[month - 1]} ${year}`
}

// Whole days between two ISO dates (b - a). Positive when b is later.
export function daysBetween(a: ISODate, b: ISODate): number {
  return Math.round((parseISO(b).getTime() - parseISO(a).getTime()) / MS_PER_DAY)
}

export function addDays(date: ISODate, days: number): ISODate {
  const next = parseISO(date)
  next.setUTCDate(next.getUTCDate() + days)
  return toISO(next)
}

// Returns the last N month keys ending at `end` (inclusive), oldest first.
export function recentMonthKeys(end: ISODate, count: number): string[] {
  const parsed = parseISO(end)
  const keys: string[] = []
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const month = new Date(
      Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth() - offset, 1),
    )
    keys.push(toISO(month).slice(0, 7))
  }
  return keys
}
