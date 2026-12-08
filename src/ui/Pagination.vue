<script setup lang="ts">
import { computed } from 'vue'
import { listQuery } from '@/utils/listQuery'

const props = defineProps<{
  page: number
  total: number
  pageSize: number
  extra?: Record<string, string>
}>()

const totalPages = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)))
const link = (n: number) => ({ query: listQuery(n, props.pageSize, props.extra) })
</script>

<template>
  <nav v-if="totalPages > 1" class="chips" aria-label="Pages">
    <RouterLink v-if="page > 1" :to="link(page - 1)" class="chip">← Prev</RouterLink>
    <span class="muted">Page {{ page }} of {{ totalPages }}</span>
    <RouterLink v-if="page < totalPages" :to="link(page + 1)" class="chip">Next →</RouterLink>
  </nav>
</template>
