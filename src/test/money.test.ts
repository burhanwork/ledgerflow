import { describe, test, expect } from 'vitest'
import {
  centsToInputValue,
  formatCents,
  formatCentsCompact,
  formatCentsPlain,
  parseCents,
  sumCents,
  taxCents,
} from '../lib/money'

describe('money formatting', () => {
  test('formats integer cents as currency', () => {
    expect(formatCents(123456)).toBe('$1,234.56')
    expect(formatCents(0)).toBe('$0.00')
    expect(formatCents(5)).toBe('$0.05')
  })

  test('formats without a currency symbol', () => {
    expect(formatCentsPlain(123456)).toBe('1,234.56')
  })

  test('formats compactly for chart axes', () => {
    expect(formatCentsCompact(1234567)).toBe('$12.3k')
    expect(formatCentsCompact(50000)).toBe('$500')
  })

  test('renders an editable input value', () => {
    expect(centsToInputValue(123456)).toBe('1234.56')
    expect(centsToInputValue(0)).toBe('0.00')
  })
})

describe('money parsing', () => {
  test('parses dollar strings into integer cents', () => {
    expect(parseCents('1,234.56')).toBe(123456)
    expect(parseCents('$99')).toBe(9900)
    expect(parseCents('0.05')).toBe(5)
  })

  test('rounds sub-cent input to the nearest cent', () => {
    expect(parseCents('99.999')).toBe(10000)
    expect(parseCents('1.994')).toBe(199)
    expect(parseCents('1.996')).toBe(200)
  })

  test('returns zero for blank or invalid input', () => {
    expect(parseCents('')).toBe(0)
    expect(parseCents('abc')).toBe(0)
    expect(parseCents('.')).toBe(0)
  })
})

describe('money arithmetic', () => {
  test('sums an array of cents', () => {
    expect(sumCents([100, 250, 50])).toBe(400)
    expect(sumCents([])).toBe(0)
  })

  test('applies a percentage tax rate and rounds', () => {
    expect(taxCents(10000, 8.5)).toBe(850)
    expect(taxCents(9999, 8.5)).toBe(850)
    expect(taxCents(10000, 0)).toBe(0)
  })
})
