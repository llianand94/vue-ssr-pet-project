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

export async function loadList(
  store: RequestState & ListState,
  request: () => Promise<PartsPage>,
): Promise<boolean> {
  store.loading = true
  store.error = false
  try {
    const res = await request()
    store.items = res.items
    store.total = res.total
    store.page = res.page
    store.pageSize = res.pageSize
    store.loaded = true
    return true
  } catch {
    store.error = true
    store.loaded = false
    store.items = []
    store.total = 0
    return false
  } finally {
    store.loading = false
  }
}
