<script setup lang="ts">
import { usePartStore } from '@/stores/parts';
import { useHead, useSeoMeta } from '@unhead/vue';
import { absoluteUrl } from '@/config/site';
import { computed, onMounted, onServerPrefetch, watch, useSSRContext } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute('part')
const store = usePartStore()

const ssrContext = import.meta.env.SSR
  ? useSSRContext<{ notFound?: boolean }>()
  : undefined

const slug = computed(() => String(route.params.slug))
const part = computed(() => store.partBySlug(slug.value))

useSeoMeta({
  title: () =>
    part.value
      ? `${part.value.name}, ${part.value.brand} (${part.value.partNumber})`
      : 'Part not found',
  description: () => part.value?.description,
  robots: () => (part.value ? undefined : 'noindex'),
})
const canonical = computed(() => (part.value ? absoluteUrl(`/part/${part.value.slug}`) : undefined))

// structured data for search engines; "<" is escaped so the JSON cannot close the tag
const jsonLd = computed(() => {
  const p = part.value
  if (!p) return undefined
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description: p.description,
    mpn: p.partNumber,
    brand: { '@type': 'Brand', name: p.brand },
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
  script: jsonLd.value ? [{ type: 'application/ld+json', innerHTML: jsonLd.value }] : [],
}))

// server: data is loaded before rendering and goes into window.__PINIA__
onServerPrefetch(async () => {
  await store.fetchPart(slug.value)
  if (!part.value && ssrContext) ssrContext.notFound = true
})
// browser: the store skips the request if the server already loaded it
onMounted(() => store.fetchPart(slug.value))
// browser: navigating between parts reuses this component
watch(slug, (value) => store.fetchPart(value))
</script>

<template>
  <section>
    <p v-if="store.loading">Loading…</p>
    <p v-else-if="store.error">Something went wrong</p>
    <template v-else-if="part">
      <h1>{{ part.name }}</h1>
      <p>{{ part.brand }} · {{ part.partNumber }}</p>
      <p>{{ part.description }}</p>
      <p>{{ part.price === null ? 'Price on request' : `${part.price} €` }}</p>
    </template>
    <template v-else>
      <h1>404</h1>
      <p>Part not found.</p>
      <p>Path: {{ route.path }}</p>
    </template>
  </section>
</template>