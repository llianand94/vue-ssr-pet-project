<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { getParts } from '@/api/parts'
import { useListQuery } from '@/hooks/useListQuery'
import { useListPrefs } from '@/stores/listPrefs'
import { useConfirm } from '@/hooks/useConfirm'
import Pagination from '@/ui/Pagination.vue'
import PageSize from '@/ui/PageSize.vue'
import type { PartsPage } from '@/types/catalog'
import { useRouter } from 'vue-router'
import { ApiError } from '@/api/http'
import { deleteAdminPart } from '@/api/admin'

// admin is client-only (no SSR), so a plain watch is enough: no onServerPrefetch
const router = useRouter()
const { page, limit } = useListQuery({ remember: true })
const listPrefs = useListPrefs()
const confirm = useConfirm()

const data = ref<PartsPage | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
const deletingId = ref<number | null>(null)
const deletingError = ref<string | null>(null)

async function load() {
  loading.value = true
  error.value = null
  try {
    // TODO: switch to an admin endpoint (GET /admin/parts) when the API has one
    data.value = await getParts({ page: page.value, limit: limit.value })
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

// reload when ?page= or ?limit= changes; immediate = first load on mount
watch([page, limit], load, { immediate: true })

// "Showing 3–4 of 17"
const range = computed(() => {
  const d = data.value
  if (!d?.items.length) return ''
  const from = (d.page - 1) * d.pageSize + 1
  return `Showing ${from}–${from + d.items.length - 1} of ${d.total}`
})

function onCreate() {
  router.push({ name: 'admin-part-new' })
}
function onEdit(id: number) {
  router.push({ name: 'admin-part', params: { id }})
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
  const snapshot = data.value;
  if (!snapshot) return;

  const lastOnPage = snapshot.items.length === 1 && page.value > 1
  deletingId.value = id;
  deletingError.value = null;
  data.value = { ...snapshot, items: snapshot.items.filter(p => p.id !== id), total: snapshot.total - 1 }
  try {
    await deleteAdminPart(id);
  } catch (e) {
    if ((e as ApiError).status !== 404) {
      data.value = snapshot;
      deletingError.value = (e as ApiError).message;
      deletingId.value = null;
      return;
    }

  }
  if (lastOnPage) 
    router.replace({ name: 'admin-parts', query: { page: 1, limit: limit.value } })
  else load()

  deletingId.value = null
}

</script>

<template>
  <section class="page">
    <header class="toolbar">
      <h1>Parts</h1>
      <button class="btn" type="button" @click="onCreate">+ New part</button>
    </header>

    <p v-if="loading && !data" class="status">Loading…</p>
    <p v-else-if="error" class="status">
      {{ error }}
      <button class="btn" type="button" @click="load">Try again</button>
    </p>
    <p v-else-if="!data?.items.length" class="status">No parts yet</p>

    <template v-else>
      <p class="muted">{{ range }}</p>
      <table class="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Brand</th>
            <th>Part number</th>
            <th>Category</th>
            <th>Price</th>
            <th aria-label="Actions"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="part in data.items" :key="part.id">
            <td>{{ part.name }}</td>
            <td>{{ part.brand }}</td>
            <td>{{ part.partNumber }}</td>
            <td>{{ part.categorySlug }}</td>
            <td>{{ part.price === null ? '—' : `${part.price} €` }}</td>
            <td class="actions">
              <button class="btn" type="button" @click="onEdit(part.id)">Edit</button>
              <button class="btn" type="button" :disabled="deletingId !== null"
                @click="onDelete(part.id)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
      <div class="footer">
        <PageSize :page-size="data.pageSize" @select="listPrefs.setLimit" />
        <Pagination :page="page" :total="data.total" :page-size="data.pageSize" />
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

.table {
  width: 100%;
  border-collapse: collapse;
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

.actions {
  display: flex;
  gap: var(--space-sm);
  justify-content: flex-end;
}
</style>
