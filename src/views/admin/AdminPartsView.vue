<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { deleteAdminPart, getAdminParts } from '@/api/admin'
import { ApiError } from '@/api/http'
import { listQuery } from '@/utils/listQuery'
import { useConfirm } from '@/hooks/useConfirm'
import { useListQuery } from '@/hooks/useListQuery'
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

// the applied search lives in the URL (?q=): reload, back and a shared link keep it
const q = computed(() => (typeof route.query.q === 'string' ? route.query.q.trim() : ''))
// what paging links must carry along
const extra = computed(() => (q.value ? { q: q.value } : undefined))

const data = ref<PartsPage | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
const deletingId = ref<number | null>(null)
const deletingError = ref<string | null>(null)

// a slow answer to an old request must not replace a newer one
let lastRequest = 0
async function load() {
  const mine = ++lastRequest
  loading.value = true
  error.value = null
  try {
    const result = await getAdminParts({ q: q.value, page: page.value, limit: limit.value })
    if (mine === lastRequest) data.value = result
  } catch (e) {
    if (mine === lastRequest) error.value = (e as Error).message
  } finally {
    if (mine === lastRequest) loading.value = false
  }
}

// reload when ?q=, ?page= or ?limit= changes; immediate = first load on mount
watch([q, page, limit], load, { immediate: true })

// the input: typing applies after a pause, Enter at once, Esc clears
const search = ref(q.value)
let timer: ReturnType<typeof setTimeout> | undefined

function applySearch() {
  clearTimeout(timer)
  const value = search.value.trim()
  if (value === q.value) return
  // replace, not push: every pause in typing would otherwise add a history entry
  router.replace({ query: listQuery(1, limit.value, value ? { q: value } : {}) })
}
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
  return `Showing ${from}–${from + d.items.length - 1} of ${d.total}${forQuery}`
})

function onCreate() {
  router.push({ name: 'admin-part-new' })
}
function onEdit(id: number) {
  router.push({ name: 'admin-part', params: { id } })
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
      <h1>Parts</h1>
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
    </form>

    <p v-if="deletingError" class="error" role="alert">{{ deletingError }}</p>

    <p v-if="loading && !data" class="status">Loading…</p>
    <p v-else-if="error" class="status">
      {{ error }}
      <button class="btn" type="button" @click="load">Try again</button>
    </p>
    <p v-else-if="!data?.items.length" class="status">
      {{ q ? `Nothing found for “${q}”` : 'No parts yet' }}
      <button v-if="q" class="btn" type="button" @click="clearSearch">Clear search</button>
    </p>

    <template v-else>
      <p class="muted">{{ range }}</p>
      <table class="table" :class="{ stale: loading }">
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
  opacity: 0.6;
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
