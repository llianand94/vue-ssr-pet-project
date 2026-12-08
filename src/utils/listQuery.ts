import { DEFAULT_PAGE_SIZE, PAGE_SIZES } from "@/config/catalog";

// allowed sizes only: see PAGE_SIZES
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
