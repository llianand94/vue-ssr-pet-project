<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import { deleteAdminPart, getAdminParts } from '@/api/admin'
import { ApiError } from '@/api/http'
import { listQuery } from '@/utils/listQuery'
import { adminBack } from '@/utils/adminBack'
import { MISSING_LABELS, parseMissing } from '@/utils/adminMissing'
import { useConfirm } from '@/hooks/useConfirm'
import { useListQuery } from '@/hooks/useListQuery'
import { useCategoriesStore } from '@/stores/categories'
import { useListPrefs } from '@/stores/listPrefs'
import type { PartsPage } from '@/types/catalog'
import Highlight from '@/ui/Highlight.vue'
import PageSize from '@/ui/PageSize.vue'
import Pagination from '@/ui/Pagination.vue'

// admin is client-only (no SSR), so a plain watch is enough: no onServerPrefetch
const route = useRoute()
const router = useRouter()
const { page, limit } = useListQuery({ remember: true })
const listPrefs = useListPrefs()
const confirm = useConfirm()

// the applied search, category and "missing data" filter live in the URL
// (?q=, ?category=, ?missing=):
// reload, back and a shared link keep them
const q = computed(() => (typeof route.query.q === 'string' ? route.query.q.trim() : ''))
const category = computed(() =>
  typeof route.query.category === 'string' ? route.query.category : '',
)
const missing = computed(() => parseMissing(route.query.missing))
const hasFilter = computed(() => !!q.value || !!category.value || !!missing.value)
const missingLabel = computed(() => (missing.value ? MISSING_LABELS[missing.value] : ''))

const categoriesStore = useCategoriesStore()
const { items: categories } = storeToRefs(categoriesStore)
onMounted(() => categoriesStore.load())
const categoryName = computed(() => categories.value.find((c) => c.slug === category.value)?.name)

// opened from the dashboard: "← Dashboard" is shown, and ?from= survives filtering and paging
const back = computed(() => {
  const b = adminBack(route.query.from)
  return b.to === '/admin' ? b : null
})

// what paging links must carry along
const extra = computed(() => {
  const params: Record<string, string> = {}
  if (back.value) params.from = back.value.to
  if (q.value) params.q = q.value
  if (category.value) params.category = category.value
  if (missing.value) params.missing = missing.value
  return Object.keys(params).length ? params : undefined
})

// any change of a filter goes back to page 1; replace, not push: typing and picking
// would otherwise add a history entry each
function filterTo(next: { q: string; category: string; missing: string }) {
  router.replace({
    query: listQuery(1, limit.value, {
      ...(back.value && { from: back.value.to }),
      ...(next.q && { q: next.q }),
      ...(next.category && { category: next.category }),
      ...(next.missing && { missing: next.missing }),
    }),
  })
}

const data = ref<PartsPage | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
const deletingId = ref<number | null>(null)
const deletingError = ref<string | null>(null)

const busy = ref(false)
let busyTimer: ReturnType<typeof setTimeout> | undefined
watch(loading, (isLoading) => {
  clearTimeout(busyTimer)
  if (isLoading) busyTimer = setTimeout(() => (busy.value = true), 150)
  else busy.value = false
})
onBeforeUnmount(() => clearTimeout(busyTimer))

// a slow answer to an old request must not replace a newer one
let lastRequest = 0
async function load() {
  const mine = ++lastRequest
  loading.value = true
  error.value = null
  try {
    const result = await getAdminParts({
      q: q.value,
      category: category.value,
      missing: missing.value ?? undefined,
      page: page.value,
      limit: limit.value,
    })
    if (mine === lastRequest) data.value = result
  } catch (e) {
    if (mine === lastRequest) error.value = (e as Error).message
  } finally {
    if (mine === lastRequest) loading.value = false
  }
}

// reload when a filter, ?page= or ?limit= changes; immediate = first load on mount
watch([q, category, missing, page, limit], load, { immediate: true })

// the input: typing applies after a pause, Enter at once, Esc clears
const search = ref(q.value)
let timer: ReturnType<typeof setTimeout> | undefined

function applySearch() {
  clearTimeout(timer)
  const value = search.value.trim()
  if (value === q.value) return
  filterTo({ q: value, category: category.value, missing: missing.value ?? '' })
}
function onCategory(slug: string) {
  filterTo({ q: q.value, category: slug, missing: missing.value ?? '' })
}
// the empty-result button: drops the search, the category and the missing filter together
function clearFilters() {
  clearTimeout(timer)
  search.value = ''
  filterTo({ q: '', category: '', missing: '' })
}
// the chip's button: only the missing filter
function clearMissing() {
  filterTo({ q: q.value, category: category.value, missing: '' })
}
// Esc in the input: only the text
function clearSearch() {
  search.value = ''
  applySearch()
}
watch(search, () => {
  clearTimeout(timer)
  timer = setTimeout(applySearch, 300)
})
// the address changed from outside (back button): the input follows it
watch(q, (value) => {
  if (value !== search.value.trim()) search.value = value
})
onBeforeUnmount(() => clearTimeout(timer))

// the API turns spaces into dashes for the slug: "brake pads" finds brake-pads-bosch
const slugQuery = computed(() => q.value.toLowerCase().replace(/\s+/g, '-'))
const slugMatches = (slug: string) => !!q.value && slug.toLowerCase().includes(slugQuery.value)

// "Showing 3–4 of 17", with the search: "… for “oil”"
const range = computed(() => {
  const d = data.value
  if (!d?.items.length) return ''
  const from = (d.page - 1) * d.pageSize + 1
  const forQuery = q.value ? ` for “${q.value}”` : ''
  const inCategory = categoryName.value ? ` in ${categoryName.value}` : ''
  const without = missingLabel.value ? ` with ${missingLabel.value}` : ''
  return `Showing ${from}–${from + d.items.length - 1} of ${d.total}${forQuery}${inCategory}${without}`
})

function onCreate() {
  router.push({ name: 'admin-part-new', query: { from: route.fullPath } })
}
function onEdit(id: number) {
  router.push({ name: 'admin-part', params: { id }, query: { from: route.fullPath } })
}
async function onDelete(id: number) {
  const name = data.value?.items.find((p) => p.id === id)?.name
  const ok = await confirm({
    title: 'Delete this part?',
    text: name ? `“${name}” will be removed from the catalog.` : undefined,
    confirmLabel: 'Delete',
    danger: true,
  })
  if (!ok) return
  const snapshot = data.value
  if (!snapshot) return

  const lastOnPage = snapshot.items.length === 1 && page.value > 1
  deletingId.value = id
  deletingError.value = null
  // optimistic: the row goes at once, the reload below makes the numbers exact
  data.value = {
    ...snapshot,
    items: snapshot.items.filter((p) => p.id !== id),
    total: snapshot.total - 1,
  }
  try {
    await deleteAdminPart(id)
  } catch (e) {
    // 404: already gone, the same result as a delete
    if ((e as ApiError).status !== 404) {
      data.value = snapshot
      deletingError.value = (e as Error).message
      deletingId.value = null
      return
    }
  }
  deletingId.value = null
  if (lastOnPage) {
    // the page would be empty: the previous one is loaded by the watch above
    router.replace({ query: listQuery(page.value - 1, limit.value, extra.value) })
  } else {
    load()
  }
}
</script>

<template>
  <section class="page">
    <header class="toolbar">
      <div class="title">
        <RouterLink v-if="back" :to="back.to" class="back">← {{ back.label }}</RouterLink>
        <h1>Parts</h1>
      </div>
      <button class="btn" type="button" @click="onCreate">+ New part</button>
    </header>

    <form class="search" role="search" @submit.prevent="applySearch">
      <input
        v-model="search"
        type="text"
        placeholder="Search by name, brand, slug or part number"
        aria-label="Search parts"
        autocomplete="off"
        @keydown.esc="clearSearch"
      />
      <button v-if="search" class="btn clear" type="button" aria-label="Clear search" @click="clearSearch">
        ✕
      </button>
      <select
        :value="category"
        aria-label="Category"
        @change="onCategory(($event.target as HTMLSelectElement).value)"
      >
        <option value="">All categories</option>
        <option v-for="c in categories" :key="c.id" :value="c.slug">{{ c.name }}</option>
      </select>
    </form>

    <!-- a thin moving line under the search: the list below is being refreshed -->
    <div class="progress" :class="{ on: busy }" :role="busy ? 'progressbar' : undefined" aria-label="Loading"></div>

    <p v-if="missing" class="chips">
      <span class="chip active">Missing: {{ missing }}</span>
      <button class="remove" type="button" :aria-label="`Remove filter: ${missingLabel}`" @click="clearMissing">
        ✕
      </button>
    </p>

    <p v-if="deletingError" class="error" role="alert">{{ deletingError }}</p>

    <p v-if="loading && !data" class="status" role="status">Loading…</p>
    <p v-else-if="error" class="status">
      {{ error }}
      <button class="btn" type="button" @click="load">Try again</button>
    </p>
    <p v-else-if="!data?.items.length" class="status">
      {{ hasFilter ? 'Nothing found' : 'No parts yet' }}{{ q ? ` for “${q}”` : '' }}{{
        categoryName ? ` in ${categoryName}` : ''
      }}{{ missingLabel ? ` with ${missingLabel}` : '' }}
      <button v-if="hasFilter" class="btn" type="button" @click="clearFilters">
        Clear filters
      </button>
    </p>

    <template v-else>
      <p class="muted" role="status">
        <template v-if="busy"><span class="spinner" aria-hidden="true"></span> Updating…</template>
        <template v-else>{{ range }}</template>
      </p>
      <table class="table" :class="{ stale: busy }" :aria-busy="busy">
        <thead>
          <tr>
            <th>Name</th>
            <th>Brand</th>
            <th>Part number</th>
            <th>Category</th>
            <th>Price</th>
            <th class="actions-cell" aria-label="Actions"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="part in data.items" :key="part.id">
            <td>
              <Highlight :text="part.name" :query="q" />
              <!-- shown only when the search found the part by its slug -->
              <small v-if="slugMatches(part.slug)" class="slug muted">
                <Highlight :text="part.slug" :query="slugQuery" />
              </small>
            </td>
            <td><Highlight :text="part.brand" :query="q" /></td>
            <td><Highlight :text="part.partNumber" :query="q" number /></td>
            <td>{{ part.categorySlug }}</td>
            <td>{{ part.price === null ? '—' : `${part.price} €` }}</td>
            <td class="actions-cell">
              <div class="actions">
                <button class="btn" type="button" @click="onEdit(part.id)">Edit</button>
                <button
                  class="btn"
                  type="button"
                  :disabled="deletingId !== null"
                  @click="onDelete(part.id)"
                >
                  Delete
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <div class="footer">
        <PageSize :page-size="data.pageSize" :extra="extra" @select="listPrefs.setLimit" />
        <Pagination :page="page" :total="data.total" :page-size="data.pageSize" :extra="extra" />
      </div>
    </template>
  </section>
</template>

<style scoped>
.title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-sm) var(--space-md);
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.search {
  display: flex;
  gap: var(--space-sm);
}

.search input {
  flex: 1;
  min-width: 0;
  padding: 10px 12px;
  border: 1px solid var(--color-border-hover);
  border-radius: 8px;
  font: inherit;
  color: var(--color-text);
  background: var(--color-background);
}

.error {
  margin: 0;
  color: #c0392b;
}

.table {
  width: 100%;
  border-collapse: collapse;
}

.slug {
  display: block;
}

.table.stale {
  opacity: 0.5;
  /* old rows must not be edited or deleted while they are being replaced */
  pointer-events: none;
  transition: opacity 0.2s;
}

/* room for the line is always reserved, so the page does not jump */
.progress {
  position: relative;
  height: 3px;
  overflow: hidden;
  border-radius: 999px;
}

.progress.on {
  background: var(--color-background-mute);
}

.progress.on::before {
  content: '';
  position: absolute;
  inset: 0 auto 0 0;
  width: 35%;
  border-radius: inherit;
  background: hsla(160, 100%, 30%, 1);
  animation: slide 1.1s ease-in-out infinite;
}

@keyframes slide {
  from {
    transform: translateX(-100%);
  }

  to {
    transform: translateX(300%);
  }
}

.spinner {
  display: inline-block;
  width: 0.8em;
  height: 0.8em;
  margin-right: 4px;
  border: 2px solid var(--color-border-hover);
  border-top-color: hsla(160, 100%, 30%, 1);
  border-radius: 50%;
  vertical-align: -1px;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .progress.on::before {
    width: 100%;
    animation: none;
    opacity: 0.6;
  }

  .spinner {
    animation: none;
  }
}

.table th,
.table td {
  padding: var(--space-sm);
  border-bottom: 1px solid var(--color-border);
  text-align: left;
}

.footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-sm) var(--space-md);
}

.actions-cell {
  width: 1%;
  white-space: nowrap;
}

.actions {
  display: flex;
  gap: var(--space-sm);
  justify-content: flex-end;
}

.actions .btn {
  padding: 6px 14px;
}
</style>
