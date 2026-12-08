<script setup lang="ts">
import { PAGE_SIZES } from '@/config/catalog'
import { listQuery } from '@/utils/listQuery'

const props = defineProps<{
  pageSize: number
  extra?: Record<string, string>
}>()

const emit = defineEmits<{ select: [size: number] }>()

// changing the size goes back to page 1
const link = (size: number) => ({ query: listQuery(1, size, props.extra) })
</script>

<template>
  <nav class="chips" aria-label="Page size">
    <span class="muted">Per page:</span>
    <RouterLink
      v-for="size in PAGE_SIZES"
      :key="size"
      :to="link(size)"
      class="chip"
      :class="{ active: size === pageSize }"
      @click="emit('select', size)"
    >
      {{ size }}
    </RouterLink>
  </nav>
</template>
