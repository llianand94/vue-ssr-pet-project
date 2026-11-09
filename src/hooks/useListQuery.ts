import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { normalizeLimit } from '@/config/catalog'

// page and page size from the URL, normalized
export function useListQuery() {
  const route = useRoute()
  const page = computed(() => Math.max(1, Number(route.query.page) || 1))
  const limit = computed(() => normalizeLimit(route.query.limit))
  return { page, limit }
}
