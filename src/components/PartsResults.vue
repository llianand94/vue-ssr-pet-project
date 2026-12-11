<script setup lang="ts">
import type { Part } from '@/types/part'
import { UNAVAILABLE_TEXT } from '@/config/messages'
import PageSize from '@/ui/PageSize.vue'
import Pagination from '@/ui/Pagination.vue'
import Highlight from '@/ui/Highlight.vue'
import LoadingLine from '@/ui/LoadingLine.vue'
import { useBusy } from '@/hooks/useBusy'
import { useRoute } from 'vue-router'

// the list address (with page, size, filters) is passed to the part page as ?from=
const route = useRoute()
const props = withDefaults(
  defineProps<{
    items: Part[]
    total: number
    page: number
    pageSize: number
    loading: boolean
    error: boolean
    extra?: Record<string, string>
    emptyText?: string
    // the search query: its match is marked in the name and the part number
    highlight?: string
  }>(),
  { emptyText: 'No parts found' },
)
const emit = defineEmits<{ retry: [] }>()
// a reload keeps the old list on screen: a progress line and a dimmed list, not an empty page
const busy = useBusy(() => props.loading)
</script>

<template>
  <!-- the first load: nothing to keep on screen yet, so rows of the future size are drawn -->
  <div v-if="loading && !items.length" class="results" aria-busy="true">
    <LoadingLine busy />
    <p class="muted" role="status"><span class="spinner" aria-hidden="true"></span> Loading…</p>
    <ul class="parts" aria-hidden="true">
      <!-- the markup of a real row, so a placeholder is exactly as tall as the part will be -->
      <li v-for="n in 4" :key="n" class="skeleton">
        <div class="part">
          <span class="info">
            <span class="name"><span class="sk">Part name of a usual length</span></span>
            <span class="muted"><span class="sk">Brand · 0 000 000 000</span></span>
          </span>
          <span class="price"><span class="sk">00.00 €</span></span>
        </div>
      </li>
    </ul>
  </div>
  <p v-else-if="error" class="status">{{ UNAVAILABLE_TEXT }}<button class="btn" type="button" @click="emit('retry')">Try again</button></p>
  <p v-else-if="!items.length" class="status">{{ emptyText }}</p>
  <div v-else class="results" :aria-busy="busy">
    <LoadingLine :busy="busy" />
    <p class="muted" role="status">
      <template v-if="busy"><span class="spinner" aria-hidden="true"></span> Updating…</template>
      <template v-else>{{ total }} {{ total === 1 ? 'part' : 'parts' }}</template>
    </p>
    <ul class="parts" :class="{ stale: busy }">
      <li v-for="part in items" :key="part.id">
        <RouterLink :to="{ path: `/part/${part.slug}`, query: { from: route.fullPath } }" class="part">
          <span class="info">
            <span class="name"><Highlight :text="part.name" :query="highlight" /></span>
            <span class="muted">
              <Highlight :text="part.brand" :query="highlight" /> · <Highlight :text="part.partNumber" :query="highlight" number />
            </span>
          </span>
          <span class="price" :class="{ muted: part.price === null }">
            {{ part.price === null ? 'Price on request' : `${part.price} €` }}
          </span>
        </RouterLink>
      </li>
    </ul>
    <div class="footer">
      <PageSize :page-size="pageSize" :extra="extra" />
      <Pagination :page="page" :total="total" :page-size="pageSize" :extra="extra" />
    </div>
  </div>
</template>

<style scoped>
.results {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.parts {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  margin: 0;
  padding: 0;
  list-style: none;
}

.part {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
  padding: var(--space-md) var(--space-lg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  color: var(--color-text);
}

.info {
  display: flex;
  flex-direction: column;
}

.name {
  color: var(--color-heading);
  font-weight: 600;
}

.price {
  white-space: nowrap;
  font-weight: 600;
}

.price.muted {
  font-weight: normal;
}

.skeleton {
  pointer-events: none;
}

.footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
}

@media (hover: hover) {
  .part:hover {
    border-color: var(--color-border-hover);
  }
}
</style>
