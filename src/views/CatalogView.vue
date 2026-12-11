<script setup lang="ts">
import { computed, onMounted, onServerPrefetch, useSSRContext, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useHead, useSeoMeta } from '@unhead/vue'
import { absoluteUrl, listCanonical } from '@/config/site'
import PartsResults from '@/components/PartsResults.vue'
import Breadcrumbs from '@/ui/Breadcrumbs.vue'
import { breadcrumbJsonLd, type Crumb } from '@/utils/breadcrumbs'
import VehicleSelect from '@/components/VehicleSelect.vue'
import { useListQuery } from '@/hooks/useListQuery'
import { useVehicleQuery } from '@/hooks/useVehicleQuery'
import { useCatalogStore } from '@/stores/catalog'
import { useCategoriesStore } from '@/stores/categories'
import { storeToRefs } from 'pinia'
import type { SsrContext } from '@/types/ssr'

const route = useRoute('catalog')
const store = useCatalogStore()
const { page, limit } = useListQuery()
const { vehicle, extra } = useVehicleQuery()

// must be taken synchronously in setup, see PartView
const ssrContext = import.meta.env.SSR
  ? useSSRContext<SsrContext>()
  : undefined

const category = computed(() =>
  route.params.category ? String(route.params.category) : undefined,
)
// the store may still hold another category's or vehicle's list: it is not shown (loader instead)
const current = computed(() =>
  store.isFor({ category: category.value, make: vehicle.value?.make, model: vehicle.value?.model }),
)
const { items: categories, error } = storeToRefs(useCategoriesStore())
const unknownCategory = computed(
  () => !error.value && !!category.value && !categories.value.some((c) => c.slug === category.value),
)
const categoryName = computed(
  () => categories.value.find((c) => c.slug === category.value)?.name ?? 'Catalog',
)

const crumbs = computed<Crumb[]>(() => {
  const list: Crumb[] = [{ name: 'Catalog', to: '/catalog' }]
  if (category.value && !unknownCategory.value) {
    list.push({ name: categoryName.value, to: `/catalog/${category.value}` })
  }
  return list
})

useSeoMeta({
  title: () =>
    unknownCategory.value
      ? 'Category not found'
      : `${categoryName.value}${page.value > 1 ? `, page ${page.value}` : ''}`,
  description: () =>
    unknownCategory.value ? undefined : `${categoryName.value}: browse parts by category.`,
  robots: () => (unknownCategory.value ? 'noindex' : undefined),
})

useHead(() => ({
  script:
    unknownCategory.value || crumbs.value.length < 2
      ? []
      : [{ type: 'application/ld+json' as const, innerHTML: breadcrumbJsonLd(crumbs.value) }],
  link: unknownCategory.value
    ? []
    : [
      {
        rel: 'canonical',
        // a vehicle-filtered list is a view of the same category: canonical is the unfiltered one
        href: vehicle.value
          ? absoluteUrl(category.value ? `/catalog/${category.value}` : '/catalog')
          : listCanonical(
            category.value ? `/catalog/${category.value}` : '/catalog',
            page.value,
            limit.value,
          ),
      },
    ],
}))

function load() {
  // unknown category: nothing to fetch
  if (unknownCategory.value) return
  return store.fetchParts({
    category: category.value,
    make: vehicle.value?.make,
    model: vehicle.value?.model,
    page: page.value,
    limit: limit.value,
  })
}

onServerPrefetch(async () => {
  await load()
  // flags are read after the load, otherwise a failed list is not seen yet
  if (ssrContext) {
    if (unknownCategory.value) ssrContext.notFound = true
    if (store.error || error.value) ssrContext.unavailable = true
  }
})
// browser: the store skips the request if the server already loaded it
onMounted(load)
// browser: category, page or page size changed through a RouterLink
watch([category, vehicle, page, limit], load)
</script>

<template>
  <section class="page">
    <Breadcrumbs :items="crumbs" />
    <h1>{{ unknownCategory ? 'Category not found' : categoryName }}</h1>

    <nav class="chips" aria-label="Categories">
      <RouterLink to="/catalog" class="chip" :class="{ active: !category }">All</RouterLink>
      <RouterLink v-for="c in categories" :key="c.slug" :to="`/catalog/${c.slug}`" class="chip"
        :class="{ active: c.slug === category }">
        {{ c.name }}
      </RouterLink>
    </nav>

    <div v-if="!unknownCategory" class="card">
      <h2>Fits my car</h2>
      <VehicleSelect filter quiet />
    </div>

    <p v-if="unknownCategory" class="status">There is no such category.</p>
    <PartsResults v-else :items="current ? store.items : []" :total="current ? store.total : 0" :page="store.page"
      :page-size="store.pageSize" :loading="store.loading || !current" :error="store.error" :extra="extra"
      :empty-text="vehicle ? 'No parts in this category for the chosen vehicle' : undefined" 
      @retry="load" />
  </section>
</template>
