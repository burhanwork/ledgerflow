import { describe, test, expect } from 'vitest'
import {
  addDays,
  daysBetween,
  formatDate,
  formatDateShort,
  monthKey,
  monthLabel,
  recentMonthKeys,
} from '../lib/dates'

describe('date formatting', () => {
  test('formats a full date', () => {
    expect(formatDate('2026-05-04')).toBe('May 4, 2026')
  })

  test('formats a short date without the year', () => {
    expect(formatDateShort('2026-12-25')).toBe('Dec 25')
  })

  test('derives a month key and label', () => {
    expect(monthKey('2026-05-04')).toBe('2026-05')
    expect(monthLabel('2026-05')).toBe('May 2026')
  })
})

describe('date arithmetic', () => {
  test('counts whole days between dates', () => {
    expect(daysBetween('2026-07-08', '2026-07-18')).toBe(10)
    expect(daysBetween('2026-07-18', '2026-07-08')).toBe(-10)
  })

  test('adds days across a month boundary', () => {
    expect(addDays('2026-07-08', 14)).toBe('2026-07-22')
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01')
  })

  test('returns the last N month keys oldest-first', () => {
    expect(recentMonthKeys('2026-07-08', 6)).toEqual([
      '2026-02',
      '2026-03',
      '2026-04',
      '2026-05',
      '2026-06',
      '2026-07',
    ])
  })
})
