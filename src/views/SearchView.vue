<script setup lang="ts">
import { computed, onMounted, onServerPrefetch, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useHead, useSeoMeta } from '@unhead/vue'
import { absoluteUrl, listCanonical } from '@/config/site'
import PartsResults from '@/components/PartsResults.vue'
import SearchForm from '@/components/SearchForm.vue'
import { useListQuery } from '@/hooks/useListQuery'
import { useSearchStore } from '@/stores/search'

const route = useRoute('search')
const store = useSearchStore()
const { page, limit } = useListQuery()

const q = computed(() => String(route.query.q ?? '').trim())

useSeoMeta({
  title: () => (q.value ? `Search: ${q.value}` : 'Search'),
  description: () => (q.value ? `Search results for “${q.value}”.` : 'Search parts by number or name.'),
  // an empty search page has nothing to index
  robots: () => (q.value ? undefined : 'noindex'),
})

useHead(() => ({
  link: [
    {
      rel: 'canonical',
      href: q.value
        ? listCanonical('/search', page.value, limit.value, { q: q.value })
        : absoluteUrl('/search'),
    },
  ],
}))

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
