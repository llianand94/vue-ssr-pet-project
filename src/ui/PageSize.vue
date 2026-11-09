<script setup lang="ts">
import { PAGE_SIZES, listQuery } from '@/config/catalog'

const props = defineProps<{
  pageSize: number
  extra?: Record<string, string>
}>()

// changing the size goes back to page 1
const link = (size: number) => ({ query: listQuery(1, size, props.extra) })
</script>

<template>
  <nav>
    Per page:
    <RouterLink v-for="size in PAGE_SIZES" :key="size" :to="link(size)">{{ size }}</RouterLink>
  </nav>
</template>
