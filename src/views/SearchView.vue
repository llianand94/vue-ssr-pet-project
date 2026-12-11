<script setup lang="ts">
import { computed, onMounted, onServerPrefetch, useSSRContext, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useHead, useSeoMeta } from '@unhead/vue'
import { absoluteUrl, listCanonical } from '@/config/site'
import PartsResults from '@/components/PartsResults.vue'
import SearchForm from '@/components/SearchForm.vue'
import VehicleSelect from '@/components/VehicleSelect.vue'
import { useListQuery } from '@/hooks/useListQuery'
import { useVehicleQuery } from '@/hooks/useVehicleQuery'
import { useSearchStore } from '@/stores/search'
import type { SsrContext } from '@/types/ssr'

const route = useRoute('search')
const store = useSearchStore()
const { page, limit } = useListQuery()
const { vehicle, extra } = useVehicleQuery()

// must be taken synchronously in setup, see PartView
const ssrContext = import.meta.env.SSR
  ? useSSRContext<SsrContext>()
  : undefined

const q = computed(() => String(route.query.q ?? '').trim())
// the store may still hold the results of another query or vehicle: they are not shown (loader instead)
const current = computed(() =>
  store.isFor({ q: q.value, make: vehicle.value?.make, model: vehicle.value?.model }),
)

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
      // a vehicle-filtered list is a view of the same search: canonical is the unfiltered one
      href: !q.value
        ? absoluteUrl('/search')
        : vehicle.value
          ? absoluteUrl('/search', { q: q.value })
          : listCanonical('/search', page.value, limit.value, { q: q.value }),
    },
  ],
}))

function load() {
  // empty query: nothing to search, do not fetch
  if (!q.value) return
  return store.fetchResults({
    q: q.value,
    make: vehicle.value?.make,
    model: vehicle.value?.model,
    page: page.value,
    limit: limit.value,
  })
}

onServerPrefetch(async () => {
  await load()
  // the search API failed: tell the server to answer 503, not 200
  if (store.error && ssrContext) ssrContext.unavailable = true
})
// browser: the store skips the request if the server already loaded it
onMounted(load)
watch([q, vehicle, page, limit], load)
</script>

<template>
  <section class="page">
    <h1>Search</h1>
    <SearchForm />
    <div class="card">
      <h2>Fits my car</h2>
      <VehicleSelect filter quiet />
    </div>

    <p v-if="!q" class="status">Type a part number or name</p>
    <PartsResults
      v-else
      :items="current ? store.items : []"
      :total="current ? store.total : 0"
      :page="store.page"
      :page-size="store.pageSize"
      :loading="store.loading || !current"
      :error="store.error"
      :extra="{ q, ...extra }"
      :highlight="q"
      :empty-text="
        vehicle ? `Nothing found for “${q}” that fits this vehicle` : `Nothing found for “${q}”`
      "
      @retry="load"
    />
  </section>
</template>
