// Client-side CSV generation and download. No dependencies — builds an RFC 4180
// style document and triggers a browser download via an object URL.

export type CsvValue = string | number

// Escapes a single field: wraps in quotes when it contains a comma, quote, or
// newline, doubling any embedded quotes.
export function escapeCsvValue(value: CsvValue): string {
  const text = String(value)
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

// Builds a CSV string from a header row and body rows.
export function toCsv(headers: string[], rows: CsvValue[][]): string {
  const lines = [headers, ...rows].map((row) =>
    row.map(escapeCsvValue).join(','),
  )
  return lines.join('\r\n')
}

// Triggers a client-side download of the given CSV content.
export function downloadCsv(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
