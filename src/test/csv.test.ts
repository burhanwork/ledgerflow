import { describe, test, expect } from 'vitest'
import { escapeCsvValue, toCsv } from '../lib/csv'

describe('csv escaping', () => {
  test('leaves plain values untouched', () => {
    expect(escapeCsvValue('Atlas Fintech')).toBe('Atlas Fintech')
    expect(escapeCsvValue(1234)).toBe('1234')
  })

  test('quotes values containing commas', () => {
    expect(escapeCsvValue('Design, build')).toBe('"Design, build"')
  })

  test('escapes embedded quotes by doubling them', () => {
    expect(escapeCsvValue('12" display')).toBe('"12"" display"')
  })

  test('quotes values with newlines', () => {
    expect(escapeCsvValue('line1\nline2')).toBe('"line1\nline2"')
  })
})

describe('csv document', () => {
  test('joins headers and rows with CRLF', () => {
    const csv = toCsv(
      ['Month', 'Revenue'],
      [
        ['May 2026', '1,234.56'],
        ['Jun 2026', 980],
      ],
    )
    expect(csv).toBe('Month,Revenue\r\nMay 2026,"1,234.56"\r\nJun 2026,980')
  })

  test('produces a header-only document when there are no rows', () => {
    expect(toCsv(['A', 'B'], [])).toBe('A,B')
  })
})
