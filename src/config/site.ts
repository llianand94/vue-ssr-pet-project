import { DEFAULT_PAGE_SIZE } from './catalog'

// canonical links must be absolute, so the site origin has to be known
export const SITE_URL = (import.meta.env.VITE_SITE_URL ?? 'http://localhost:5173').replace(/\/$/, '')

export function absoluteUrl(path: string, query: Record<string, string | number> = {}): string {
  const qs = new URLSearchParams(
    Object.entries(query).map(([k, v]) => [k, String(v)]),
  ).toString()
  return `${SITE_URL}${path}${qs ? `?${qs}` : ''}`
}

// One canonical address per list page. A non-default page size shows different
// items, so it points to the first page of the default listing instead.
export function listCanonical(
  path: string,
  page: number,
  limit: number,
  extra: Record<string, string | number> = {},
): string {
  if (limit !== DEFAULT_PAGE_SIZE) return absoluteUrl(path, extra)
  return absoluteUrl(path, { ...extra, ...(page > 1 && { page }) })
}
