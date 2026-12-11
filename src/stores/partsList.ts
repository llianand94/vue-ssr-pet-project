// Shared by the stores that hold a paginated list of parts (catalog and search).
import type { PartsPage } from '@/types/catalog'
import type { Part } from '@/types/part'
import type { RequestState } from './request'

export interface ListState {
  items: Part[]
  total: number
  page: number
  pageSize: number
}
export const createListState = (): ListState => ({
  items: [],
  total: 0,
  page: 1,
  pageSize: 1,
})

// another list is going to be shown (other category, vehicle or query): the old one is not
// kept on screen, it would be taken for the new one. A change of page or size keeps it
export function resetList(store: RequestState & ListState) {
  store.items = []
  store.total = 0
  store.loaded = false
  store.error = false
}

// the newest request of each store: a slow answer to an old one must not replace a newer list
const latest = new WeakMap<object, number>()

export async function loadList(
  store: RequestState & ListState,
  request: () => Promise<PartsPage>,
): Promise<boolean> {
  const mine = (latest.get(store) ?? 0) + 1
  latest.set(store, mine)
  store.loading = true
  store.error = false
  try {
    const res = await request()
    if (latest.get(store) !== mine) return false
    store.items = res.items
    store.total = res.total
    store.page = res.page
    store.pageSize = res.pageSize
    store.loaded = true
    return true
  } catch {
    if (latest.get(store) !== mine) return false
    store.error = true
    store.loaded = false
    store.items = []
    store.total = 0
    return false
  } finally {
    if (latest.get(store) === mine) store.loading = false
  }
}
