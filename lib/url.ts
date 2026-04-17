/**
 * Normalize URL for grouping analytics events.
 * Same URL with different trailing slash / case / query should group together.
 */
export function normalizeUrl(raw: string): string {
  if (!raw || typeof raw !== 'string') return ''
  const trimmed = raw.trim()
  if (!trimmed || trimmed === '#') return ''
  try {
    const u = new URL(trimmed)
    const host = u.hostname.toLowerCase()
    const path = u.pathname.replace(/\/+$/, '') || '/'
    return `${u.protocol}//${host}${path}`
  } catch {
    return trimmed.toLowerCase()
  }
}
