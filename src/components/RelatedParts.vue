<script setup lang="ts">
import type { Part } from '@/types/part'

defineProps<{ parts: Part[]; title: string }>()
</script>

<template>
  <section v-if="parts.length" class="related" aria-labelledby="related-title">
    <h2 id="related-title">{{ title }}</h2>
    <ul class="cards">
      <li v-for="p in parts" :key="p.id">
        <RouterLink :to="`/part/${p.slug}`" class="card item">
          <span class="muted brand">{{ p.brand }}</span>
          <span class="name">{{ p.name }}</span>
          <span v-if="p.partNumber" class="muted">{{ p.partNumber }}</span>
          <span class="price" :class="{ muted: p.price === null }">
            {{ p.price === null ? 'Price on request' : `${p.price} €` }}
          </span>
        </RouterLink>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.related {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: var(--space-md);
  margin: 0;
  padding: 0;
  list-style: none;
}

.item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  height: 100%;
  color: var(--color-text);
  text-decoration: none;
  transition:
    border-color 0.2s,
    box-shadow 0.2s;
}

.brand {
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.name {
  color: var(--color-heading);
  font-weight: 600;
}

/* the price sits at the bottom, so the cards of a row look even */
.price {
  margin-top: auto;
  padding-top: var(--space-sm);
  font-weight: 600;
}

.price.muted {
  font-weight: normal;
}

@media (hover: hover) {
  .item:hover {
    background-color: var(--color-background);
    border-color: hsla(160, 100%, 30%, 1);
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
  }
}
</style>
