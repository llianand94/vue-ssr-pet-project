<script setup lang="ts">
import type { Crumb } from '@/config/breadcrumbs'

// the last item is the current page: shown as text, not a link
defineProps<{ items: Crumb[] }>()
</script>

<template>
  <nav class="breadcrumbs" aria-label="Breadcrumb">
    <ol>
      <li v-for="(c, i) in items" :key="c.to">
        <RouterLink v-if="i < items.length - 1" :to="c.to">{{ c.name }}</RouterLink>
        <span v-else aria-current="page">{{ c.name }}</span>
      </li>
    </ol>
    <!-- optional action at the end of the row, e.g. a "back" button -->
    <slot />
  </nav>
</template>

<style scoped>
/* fixed height: the row takes the same space on every page that has it */
.breadcrumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-sm) var(--space-md);
  min-height: 44px;
  font-size: 0.9rem;
  color: var(--color-text-muted);
}

ol {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  margin: 0;
  padding: 0;
  list-style: none;
}

li + li::before {
  content: '›';
  margin: 0 var(--space-sm);
}

a {
  padding: 0;
}

[aria-current] {
  color: var(--color-text);
}
</style>
