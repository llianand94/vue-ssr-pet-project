<script setup lang="ts">
import { computed, onMounted, onServerPrefetch, useSSRContext, watch } from 'vue'
import { useRoute } from 'vue-router'
import { CATEGORIES } from '@/api/parts'
import { DEFAULT_PAGE_SIZE, PAGE_SIZES, normalizeLimit } from '@/config/catalog'
import { useCatalogStore } from '@/stores/catalog'

const route = useRoute('catalog')
const store = useCatalogStore()

// must be taken synchronously in setup, see PartView
const ssrContext = import.meta.env.SSR
  ? useSSRContext<{ notFound?: boolean }>()
  : undefined

const page = computed(() => Math.max(1, Number(route.query.page) || 1))
const limit = computed(() => normalizeLimit(route.query.limit))
const category = computed(() =>
  route.params.category ? String(route.params.category) : undefined,
)
const unknownCategory = computed(
  () => !!category.value && !CATEGORIES.some((c) => c.slug === category.value),
)
const totalPages = computed(() => Math.max(1, Math.ceil(store.total / store.pageSize)))

// defaults are omitted from the URL so every page has one canonical address
const linkQuery = (n: number, size: number) => ({
  ...(n > 1 && { page: n }),
  ...(size !== DEFAULT_PAGE_SIZE && { limit: size }),
})
const pageLink = (n: number) => ({ query: linkQuery(n, limit.value) })
// changing the size goes back to page 1
const sizeLink = (size: number) => ({ query: linkQuery(1, size) })

function load() {
  // unknown category: nothing to fetch
  if (unknownCategory.value) return
  return store.fetchParts(category.value, page.value, limit.value)
}

onServerPrefetch(async () => {
  if (unknownCategory.value && ssrContext) ssrContext.notFound = true
  await load()
})
// browser: the store skips the request if the server already loaded it
onMounted(load)
// browser: category or page changed through a RouterLink
watch([category, page, limit], load)
</script>

<template>
  <section>
    <h1>Catalog</h1>

    <nav>
      <RouterLink v-for="c in CATEGORIES" :key="c.slug" :to="`/catalog/${c.slug}`">
        {{ c.name }}
      </RouterLink>
    </nav>

    <p v-if="unknownCategory">Category not found</p>
    <p v-else-if="store.error">Something went wrong</p>
    <p v-else-if="store.loading">Loading…</p>
    <p v-else-if="!store.items.length">No parts found</p>
    <template v-else>
      <ul>
        <li v-for="part in store.items" :key="part.id">
          <RouterLink :to="`/part/${part.slug}`">{{ part.name }}</RouterLink>
          · {{ part.brand }} ·
          {{ part.price === null ? 'Price on request' : `${part.price} €` }}
        </li>
      </ul>

      <nav>
        Per page:
        <RouterLink v-for="size in PAGE_SIZES" :key="size" :to="sizeLink(size)">
          {{ size }}
        </RouterLink>
      </nav>

      <nav v-if="totalPages > 1">
        <RouterLink v-if="page > 1" :to="pageLink(page - 1)">Prev</RouterLink>
        <span>Page {{ page }} of {{ totalPages }}</span>
        <RouterLink v-if="page < totalPages" :to="pageLink(page + 1)">Next</RouterLink>
      </nav>
    </template>
  </section>
</template>
