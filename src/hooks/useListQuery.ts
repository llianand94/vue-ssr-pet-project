import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { normalizeLimit } from '@/utils/listQuery'
import { useListPrefs } from '@/stores/listPrefs'

// page and page size from the URL, normalized.
// remember: the page size is also kept between lists and reloads (admin only: the
// public lists stay a pure function of the URL, so SSR and canonical URLs are not affected)
export function useListQuery({ remember = false }: { remember?: boolean } = {}) {
  const route = useRoute()
  const prefs = remember ? useListPrefs() : null
  prefs?.restore()

  const page = computed(() => Math.max(1, Number(route.query.page) || 1))
  // the URL wins; no ?limit= means the default size (public) or the saved one (admin)
  const limit = computed(() =>
    route.query.limit === undefined && prefs ? prefs.limit : normalizeLimit(route.query.limit),
  )

  // a link with an explicit ?limit= becomes the new preference.
  // Picking the default size has no ?limit= in the URL: PageSize reports that by a click
  if (prefs) {
    watch(
      () => route.query.limit,
      (value) => {
        if (value !== undefined) prefs.setLimit(normalizeLimit(value))
      },
      { immediate: true },
    )
  }
  return { page, limit }
}
