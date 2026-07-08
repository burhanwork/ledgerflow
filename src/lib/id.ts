// Small unique-id helper. Uses the platform UUID generator when available and
// falls back to a timestamp+counter combination otherwise.
let counter = 0

export function createId(prefix: string): string {
  counter += 1
  const globalCrypto = typeof crypto !== 'undefined' ? crypto : undefined
  if (globalCrypto && typeof globalCrypto.randomUUID === 'function') {
    return `${prefix}-${globalCrypto.randomUUID().slice(0, 8)}`
  }
  return `${prefix}-${Date.now().toString(36)}-${counter}`
}
