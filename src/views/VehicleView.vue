<script setup lang="ts">
import { computed, onMounted, onServerPrefetch, useSSRContext, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useHead, useSeoMeta } from '@unhead/vue'
import PartsResults from '@/components/PartsResults.vue'
import VehicleSelect from '@/components/VehicleSelect.vue'
import { listCanonical } from '@/config/site'
import { useListQuery } from '@/hooks/useListQuery'
import { useCatalogStore } from '@/stores/catalog'
import { useVehicleStore } from '@/stores/vehicles'
import type { SsrContext } from '@/types/ssr'

const route = useRoute('vehicle')
const store = useCatalogStore()
const vehicleStore = useVehicleStore()
const { page, limit } = useListQuery()

// must be taken synchronously in setup, see PartView
const ssrContext = import.meta.env.SSR
  ? useSSRContext<SsrContext>()
  : undefined

const make = computed(() => String(route.params.make))
const model = computed(() => String(route.params.model))
const vehicles = computed(() => vehicleStore.vehiclesByModel[`${make.value}/${model.value}`])
const unknown = computed(() => !vehicleStore.error && vehicles.value !== undefined && vehicles.value.length === 0)
const name = computed(() => {
  const v = vehicles.value?.[0]
  // the API may be down: fall back to the slugs from the URL, never an empty title
  return v ? `${v.make} ${v.model}` : `${make.value} ${model.value}`
})

// the store may still hold the list of another vehicle or category (and the vehicle itself
// is fetched first): such a list is not shown, the page shows the loader instead
const current = computed(() => store.isFor({ make: make.value, model: model.value }))

const years = (from: number, to: number | null) => `${from}–${to ?? 'now'}`

useSeoMeta({
  title: () => (unknown.value ? 'Vehicle not found' : `Parts for ${name.value}`),
  description: () => (vehicles.value?.length ? `Spare parts that fit ${name.value}.` : undefined),
  robots: () => (unknown.value ? 'noindex' : undefined),
})
useHead(() => ({
  link: unknown.value
    ? []
    : [
        {
          rel: 'canonical',
          href: listCanonical(`/vehicle/${make.value}/${model.value}`, page.value, limit.value),
        },
      ],
}))

async function load() {
  await vehicleStore.fetchVehicles(make.value, model.value)
  // unknown model: nothing to list
  if (unknown.value) return
  await store.fetchParts({ make: make.value, model: model.value, page: page.value, limit: limit.value })
}

onServerPrefetch(async () => {
  await load()
  if (ssrContext) {
    if (unknown.value) ssrContext.notFound = true
    if (vehicleStore.error || store.error) ssrContext.unavailable = true
  }  
})
// browser: the stores skip requests the server already answered
onMounted(load)
watch([make, model, page, limit], load)
</script>

<template>
  <section class="page">
    <h1>{{ unknown ? 'Vehicle not found' : `Parts for ${name}` }}</h1>
    <div class="card">
      <VehicleSelect quiet />
    </div>

    <p v-if="unknown" class="status">There is no such vehicle in the catalog.</p>
    <template v-else>
      <ul v-if="vehicles?.length" class="chips generations">
        <li v-for="v in vehicles" :key="v.id" class="chip">
          <strong>{{ v.generation }}</strong>
          <span class="muted"> · {{ years(v.yearFrom, v.yearTo) }} · {{ v.engine }}</span>
        </li>
      </ul>
      <PartsResults
        :items="current ? store.items : []"
        :total="current ? store.total : 0"
        :page="store.page"
        :page-size="store.pageSize"
        :loading="store.loading || !current"
        :error="store.error"
        @retry="load"
        empty-text="No parts for this vehicle yet"
      />
    </template>
  </section>
</template>

<style scoped>
.generations {
  margin: 0;
  padding: 0;
  list-style: none;
}

.generations .chip {
  cursor: default;
  user-select: none;
}
.generations .chip:hover {
  border-color: var(--color-border);
}
</style>
