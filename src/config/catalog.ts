// allowed page sizes: anything else falls back to the default,
// so ?limit= cannot be abused and URLs do not multiply
export const PAGE_SIZES = [2, 6, 12, 24] as const
export const DEFAULT_PAGE_SIZE = PAGE_SIZES[0]

export function normalizeLimit(value: unknown): number {
  const n = Number(value)
  return (PAGE_SIZES as readonly number[]).includes(n) ? n : DEFAULT_PAGE_SIZE
}

// query for a list link; defaults are omitted so every page has one canonical URL.
// `extra` carries other params that must survive paging (for example q)
export function listQuery(page: number, limit: number, extra: Record<string, string> = {}) {
  return {
    ...extra,
    ...(page > 1 && { page }),
    ...(limit !== DEFAULT_PAGE_SIZE && { limit }),
  }
}
