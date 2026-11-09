<script setup lang="ts">
import type { Part } from '@/types/part'
import PageSize from '@/ui/PageSize.vue'
import Pagination from '@/ui/Pagination.vue'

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
  }>(),
  { emptyText: 'No parts found' },
)
</script>

<template>
  <p v-if="error">Something went wrong</p>
  <p v-else-if="loading">Loading…</p>
  <p v-else-if="!items.length">{{ emptyText }}</p>
  <template v-else>
    <ul>
      <li v-for="part in items" :key="part.id">
        <RouterLink :to="`/part/${part.slug}`">{{ part.name }}</RouterLink>
        · {{ part.brand }} ·
        {{ part.price === null ? 'Price on request' : `${part.price} €` }}
      </li>
    </ul>
    <PageSize :page-size="pageSize" :extra="extra" />
    <Pagination :page="page" :total="total" :page-size="pageSize" :extra="extra" />
  </template>
</template>
