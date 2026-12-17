<script setup lang="ts">
import { useSeoMeta } from '@unhead/vue'
import SearchForm from '@/components/SearchForm.vue'
import VehicleSelect from '@/components/VehicleSelect.vue'
import { useCategoriesStore } from '@/stores/categories'
import { storeToRefs } from 'pinia'
import { UNAVAILABLE_TEXT } from '@/config/messages'

const EXAMPLES = ['brake pads', 'oil filter', '0 986 494 105']
const categoriesStore = useCategoriesStore()
const { items: categories, error } = storeToRefs(categoriesStore)

useSeoMeta({
  description: 'Auto parts catalog: search by part number or name, browse by category, and see which parts fit your vehicle.',
})
</script>

<template>
  <div class="page home">
    <section class="hero">
      <h1>Find the right part</h1>
      <p class="subtitle">Search by part number or name</p>
      <SearchForm class="hero-search" />
      <p class="chips examples">
        <span>Try:</span>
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
      <p v-if="error" class="hint status">{{ UNAVAILABLE_TEXT }}<button type="button" class="btn"
          @click="categoriesStore.load()">Try again</button></p>
      <ul v-else class="categories">
        <li v-for="c in categories" :key="c.slug">
          <RouterLink :to="`/catalog/${c.slug}`" class="category">{{ c.name }}</RouterLink>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.home {
  gap: var(--space-xl);
}

.hero {
  text-align: center;
  padding: var(--space-xl) 0 var(--space-lg);
}

.subtitle {
  margin: var(--space-sm) 0 var(--space-lg);
  color: var(--color-text-muted);
}

.hint {
  margin: var(--space-xs) 0 var(--space-md);
  color: var(--color-text-muted);
}

.hero-search {
  max-width: 640px;
  margin: 0 auto;
}

.examples {
  justify-content: center;
  margin-top: var(--space-md);
  color: var(--color-text-muted);
  font-size: 0.9rem;
}

.categories {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: var(--space-sm);
  margin-top: var(--space-md);
  padding: 0;
  list-style: none;
}

.category {
  display: block;
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  color: var(--color-heading);
  font-size: 1rem;
  text-align: center;
}

@media (hover: hover) {
  .category:hover {
    border-color: var(--color-border-hover);
  }
}
</style>
