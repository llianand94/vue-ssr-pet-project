<script setup lang="ts">
import type { Part } from '@/types/part'
import { UNAVAILABLE_TEXT } from '@/config/messages'
import PageSize from '@/ui/PageSize.vue'
import Pagination from '@/ui/Pagination.vue'
import Highlight from '@/ui/Highlight.vue'
import { useRoute } from 'vue-router'

// the list address (with page, size, filters) is passed to the part page as ?from=
const route = useRoute()
withDefaults(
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
</script>

<template>
  <p v-if="loading" class="status">Loading…</p>
  <p v-else-if="error" class="status">{{ UNAVAILABLE_TEXT }}<button class="btn" type="button" @click="emit('retry')">Try again</button></p>
  <p v-else-if="!items.length" class="status">{{ emptyText }}</p>
  <div v-else class="results">
    <p class="muted">{{ total }} {{ total === 1 ? 'part' : 'parts' }}</p>
    <ul class="parts">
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
