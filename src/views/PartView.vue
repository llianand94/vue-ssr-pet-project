<script setup lang="ts">
import { usePartStore } from '@/stores/parts';
import { useHead, useSeoMeta } from '@unhead/vue';
import { absoluteUrl } from '@/config/site';
import Breadcrumbs from '@/ui/Breadcrumbs.vue';
import NotFound from '@/components/NotFound.vue';
import PartFitment from '@/components/PartFitment.vue';
import RelatedParts from '@/components/RelatedParts.vue';
import { useMyVehicleStore } from '@/stores/myVehicle';
import { safeLocalPath } from '@/utils/safePath';
import { breadcrumbJsonLd, type Crumb } from '@/utils/breadcrumbs';
import { computed, onMounted, onServerPrefetch, watch, useSSRContext } from 'vue';
import { useRoute } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useCategoriesStore } from '@/stores/categories';
import { UNAVAILABLE_TEXT } from '@/config/messages';
import type { SsrContext } from '@/types/ssr';

const route = useRoute('part')
const store = usePartStore()

const ssrContext = import.meta.env.SSR
  ? useSSRContext<SsrContext>()
  : undefined

const backTo = computed(() => safeLocalPath(route.query.from))
const slug = computed(() => String(route.params.slug))
const part = computed(() => store.partBySlug(slug.value))
const { items: categories } = storeToRefs(useCategoriesStore())
const category = computed(() => categories.value.find((c) => c.slug === part.value?.categorySlug))

// the visitor's own vehicle (cookie): does this part fit it? Said only when the part lists vehicles
const mine = useMyVehicleStore()
const fit = computed(() => {
  if (!mine.make || !mine.model || !part.value?.vehicles.length) return null
  const fits = part.value.vehicles.some((v) => v.makeSlug === mine.make && v.modelSlug === mine.model)
  return { fits, label: mine.label }
})
const related = computed(() => store.related[slug.value] ?? [])

const backLabel = computed(() => {
  const fromList = backTo.value?.startsWith('/search') || backTo.value?.startsWith('/vehicle')
  return fromList ? 'Back to results' : (category.value?.name ?? 'Catalog')
})

// the first part number; '' when the part has none (then no brackets in the title, no mpn)
// [name, value] pairs in the order the API sent them
const specs = computed(() => Object.entries(part.value?.specs ?? {}))

const mpn = computed(() => part.value?.partNumber ?? '')

useSeoMeta({
  title: () =>
    part.value
      ? `${part.value.name}, ${part.value.brand}${mpn.value ? ` (${mpn.value})` : ''}`
      : store.error
        ? 'Temporarily unavailable'
        : 'Part not found',
  description: () => part.value?.description,
  robots: () => (part.value ? undefined : 'noindex'),
})
const canonical = computed(() => (part.value ? absoluteUrl(`/part/${part.value.slug}`) : undefined))

const crumbs = computed<Crumb[]>(() => {
  const list: Crumb[] = [{ name: 'Catalog', to: '/catalog' }]
  if (!part.value) return list
  if (category.value) list.push({ name: category.value.name, to: `/catalog/${category.value.slug}` })
  list.push({ name: part.value.name, to: `/part/${part.value.slug}` })
  return list
})

// structured data for search engines; "<" is escaped so the JSON cannot close the tag
const jsonLd = computed(() => {
  const p = part.value
  if (!p) return undefined
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: p.description,
    // no numbers: the field is left out instead of an empty "mpn"
    ...(mpn.value ? { mpn: mpn.value } : {}),
    brand: { '@type': 'Brand', name: p.brand },
    ...(specs.value.length && {
      additionalProperty: specs.value.map(([name, value]) => ({
        '@type': 'PropertyValue',
        name,
        value,
      })),
    }),
    url: canonical.value,
    // price null means "on request": no offer is published
    ...(p.price !== null && {
      offers: {
        '@type': 'Offer',
        price: p.price.toFixed(2),
        priceCurrency: 'EUR',
        url: canonical.value,
      },
    }),
  }).replace(/</g, '\\u003c')
})

useHead(() => ({
  link: canonical.value ? [{ rel: 'canonical', href: canonical.value }] : [],
  script: [
    ...(jsonLd.value ? [{ type: 'application/ld+json' as const, innerHTML: jsonLd.value }] : []),
    ...(part.value
      ? [{ type: 'application/ld+json' as const, innerHTML: breadcrumbJsonLd(crumbs.value) }]
      : []),
  ],
}))

// server: data is loaded before rendering and goes into window.__PINIA__
// the part is shown first; "more in this category" follows
const loadRelated = () => (part.value ? store.fetchRelated(part.value) : undefined)

onServerPrefetch(async () => {
  await store.fetchPart(slug.value)
  await loadRelated()
  if (ssrContext) {
    if (store.error) ssrContext.unavailable = true
    else if (!part.value) ssrContext.notFound = true
  }
})
// browser: the store skips the request if the server already loaded it
onMounted(async () => {
  await store.fetchPart(slug.value)
  await loadRelated()
})
// browser: navigating between parts reuses this component
watch(slug, async (value) => {
  await store.fetchPart(value)
  await loadRelated()
})
</script>

<template>
  <section class="page">
    <Breadcrumbs :items="crumbs">
      <RouterLink v-if="part && !store.loading && !store.error"
        :to="backTo ?? (category ? `/catalog/${category.slug}` : '/catalog')" class="back">
        ← {{ backLabel }}
      </RouterLink>
    </Breadcrumbs>
    <p v-if="store.loading" class="status">Loading…</p>
    <p v-else-if="store.error" class="status">{{ UNAVAILABLE_TEXT }}<button type="button" class="btn"
        @click="store.fetchPart(slug)">Try again</button></p>
    <template v-else-if="part">
      <article class="card product">
        <div class="main">
          <p v-if="category" class="chips">
            <RouterLink :to="`/catalog/${category.slug}`" class="chip">{{ category.name }}</RouterLink>
          </p>
          <p class="muted brand">{{ part.brand }}</p>
          <h1>{{ part.name }}</h1>
          <p v-if="part.partNumbers.length" class="chips">
            <span class="muted">Part no.</span>
            <span v-for="n in part.partNumbers" :key="n" class="chip">{{ n }}</span>
          </p>
          <p>{{ part.description }}</p>
          <p v-if="fit" class="fit" :class="fit.fits ? 'yes' : 'no'" role="status">
            {{ fit.fits ? `✓ Fits your ${fit.label}` : `Not listed for your ${fit.label}` }}
          </p>
        </div>
        <aside class="buy">
          <p class="price" :class="{ muted: part.price === null }">
            {{ part.price === null ? 'Price on request' : `${part.price} €` }}
          </p>
        </aside>
      </article>
      <PartFitment :vehicles="part.vehicles" :mine="{ make: mine.make, model: mine.model }" />
      <section v-if="specs.length" class="card specs">
        <h2>Specifications</h2>
        <dl>
          <div v-for="[name, value] in specs" :key="name" class="row">
            <dt class="muted">{{ name }}</dt>
            <dd>{{ value }}</dd>
          </div>
        </dl>
      </section>
      <RelatedParts :parts="related" :title="`More in ${category?.name ?? 'this category'}`" />
    </template>
    <NotFound v-else title="Part not found" text="This part does not exist or is no longer in the catalog."
      :path="route.path" />
  </section>
</template>

<style scoped>
.fit {
  align-self: flex-start;
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 0.9rem;
  font-weight: 600;
}

.fit.yes {
  color: hsla(160, 100%, 25%, 1);
  background: hsla(160, 100%, 37%, 0.14);
}

.fit.no {
  color: var(--color-text-muted);
  background: var(--color-background-mute);
}

.specs dl {
  margin: var(--space-sm) 0 0;
}

.specs .row {
  display: grid;
  grid-template-columns: minmax(120px, 1fr) 2fr;
  gap: var(--space-md);
  padding: var(--space-sm) 0;
  border-top: 1px solid var(--color-border);
}

.specs dd {
  margin: 0;
}

.product {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: var(--space-lg);
}

.main {
  display: flex;
  flex: 1 1 320px;
  flex-direction: column;
  gap: var(--space-sm);
}

.brand {
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-size: 0.8rem;
}

/* a number is never split across lines; chips wrap as whole pills, side by side */
.chips {
  margin: 0;
}

.chip {
  white-space: nowrap;
}

.buy {
  align-self: flex-start;
  min-width: 180px;
  padding: var(--space-md) var(--space-lg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-background);
}

.price {
  font-size: 1.5rem;
  font-weight: 600;
}

.price.muted {
  font-size: 1.1rem;
  font-weight: normal;
}
</style>
