// Integer-cents money helpers. Every amount in the app is an integer number of
// cents; formatting and parsing happen only at the UI boundary.

const CENTS_PER_UNIT = 100

export function sumCents(values: number[]): number {
  return values.reduce((total, value) => total + value, 0)
}

// Formats integer cents as a currency string, e.g. 123456 -> "$1,234.56".
export function formatCents(cents: number, currency = 'USD'): string {
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  })

  return formatter.format(cents / CENTS_PER_UNIT)
}

// Formats integer cents without a currency symbol, e.g. 123456 -> "1,234.56".
export function formatCentsPlain(cents: number): string {
  const formatter = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

  return formatter.format(cents / CENTS_PER_UNIT)
}

// Compact currency for dense chart labels, e.g. 1234567 -> "$12.3k".
export function formatCentsCompact(cents: number, currency = 'USD'): string {
  const units = cents / CENTS_PER_UNIT
  const symbol = currency === 'USD' ? '$' : ''

  if (Math.abs(units) >= 1000) {
    return `${symbol}${(units / 1000).toFixed(1)}k`
  }

  return `${symbol}${Math.round(units)}`
}

// Parses a user-entered dollar string into integer cents. Tolerates commas,
// currency symbols, and whitespace. Returns 0 for blank/invalid input.
export function parseCents(input: string): number {
  const cleaned = input.replace(/[^0-9.-]/g, '').trim()
  if (cleaned === '' || cleaned === '-' || cleaned === '.') {
    return 0
  }

  const units = Number.parseFloat(cleaned)
  if (Number.isNaN(units)) {
    return 0
  }

  return Math.round(units * CENTS_PER_UNIT)
}

// Renders integer cents as an editable input value, e.g. 123456 -> "1234.56".
export function centsToInputValue(cents: number): string {
  return (cents / CENTS_PER_UNIT).toFixed(2)
}

// Applies a percentage tax rate to a cents subtotal, rounded to the nearest cent.
export function taxCents(subtotalCents: number, taxRatePct: number): number {
  return Math.round((subtotalCents * taxRatePct) / 100)
}
