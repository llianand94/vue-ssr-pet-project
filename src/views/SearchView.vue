<script setup lang="ts">
import { computed, onMounted, onServerPrefetch, watch } from 'vue'
import { useRoute } from 'vue-router'
import PartsResults from '@/components/PartsResults.vue'
import SearchForm from '@/components/SearchForm.vue'
import { useListQuery } from '@/hooks/useListQuery'
import { useSearchStore } from '@/stores/search'

const route = useRoute('search')
const store = useSearchStore()
const { page, limit } = useListQuery()

const q = computed(() => String(route.query.q ?? '').trim())

function load() {
  // empty query: nothing to search, do not fetch
  if (!q.value) return
  return store.fetchResults(q.value, page.value, limit.value)
}

onServerPrefetch(load)
// browser: the store skips the request if the server already loaded it
onMounted(load)
watch([q, page, limit], load)
</script>

<template>
  <section>
    <h1>Search</h1>
    <SearchForm />

    <p v-if="!q">Type a part number or name</p>
    <PartsResults
      v-else
      :items="store.items"
      :total="store.total"
      :page="store.page"
      :page-size="store.pageSize"
      :loading="store.loading"
      :error="store.error"
      :extra="{ q }"
      :empty-text="`Nothing found for “${q}”`"
    />
  </section>
</template>
