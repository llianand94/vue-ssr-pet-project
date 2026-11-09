<script setup lang="ts">
import { usePartStore } from '@/stores/parts';
import { useSeoMeta } from '@unhead/vue';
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