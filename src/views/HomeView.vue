<script setup lang="ts">
import { CATEGORIES } from '@/api/parts'
import SearchForm from '@/components/SearchForm.vue'
import VehicleSelect from '@/components/VehicleSelect.vue'

const EXAMPLES = ['brake pads', 'oil filter', '0 986 494 105']
</script>

<template>
  <div class="home">
    <section class="hero">
      <h1>Find the right part</h1>
      <p class="subtitle">Search by part number or name</p>
      <SearchForm class="hero-search" />
      <p class="examples">
        Try:
        <RouterLink
          v-for="e in EXAMPLES"
          :key="e"
          :to="{ path: '/search', query: { q: e } }"
          class="chip"
        >
          {{ e }}
        </RouterLink>
      </p>
    </section>

    <section class="card">
      <h2>Shop by vehicle</h2>
      <p class="hint">Pick your make and model to see parts that fit.</p>
      <VehicleSelect />
    </section>

    <section>
      <h2>Browse by category</h2>
      <ul class="categories">
        <li v-for="c in CATEGORIES" :key="c.slug">
          <RouterLink :to="`/catalog/${c.slug}`" class="category">{{ c.name }}</RouterLink>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  gap: var(--space-xl);
}

.hero {
  text-align: center;
  padding: var(--space-xl) 0 var(--space-lg);
}

.subtitle,
.hint {
  color: var(--color-text-muted);
}

.subtitle {
  margin: var(--space-sm) 0 var(--space-lg);
}

.hero-search {
  max-width: 640px;
  margin: 0 auto;
}

.examples {
  margin-top: var(--space-md);
  color: var(--color-text-muted);
  font-size: 0.9rem;
}

.chip {
  display: inline-block;
  margin-left: var(--space-xs);
  padding: 2px 10px;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  color: var(--color-text);
}

.card {
  padding: var(--space-lg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-background-soft);
}

.hint {
  margin: var(--space-xs) 0 var(--space-md);
}

.categories {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: var(--space-md);
  margin-top: var(--space-md);
  padding: 0;
  list-style: none;
}

.category {
  display: block;
  padding: var(--space-lg) var(--space-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  color: var(--color-heading);
  font-size: 1.1rem;
  text-align: center;
}

@media (hover: hover) {
  .category:hover,
  .chip:hover {
    border-color: var(--color-border-hover);
  }
}
</style>
