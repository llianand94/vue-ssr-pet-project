<script setup lang="ts">
import SearchForm from '@/components/SearchForm.vue'
import { useCategoriesStore } from '@/stores/categories';
import { storeToRefs } from 'pinia';

const { items: categories } = storeToRefs(useCategoriesStore())
// shared "not found" block: a wrong address, a part that does not exist
withDefaults(
  defineProps<{
    title?: string
    text?: string
    path?: string // the address that was not found, shown for the user to check
  }>(),
  { title: 'Page not found', text: 'It may have been moved or the address is mistyped.' },
)
</script>

<template>
  <div class="not-found">
    <p class="code" aria-hidden="true">404</p>
    <h1>{{ title }}</h1>
    <p class="muted">{{ text }}</p>
    <p v-if="path" class="path">{{ path }}</p>

    <SearchForm class="search" />

    <p class="muted">Or go to:</p>
    <div class="chips links">
      <RouterLink to="/" class="chip">Home</RouterLink>
      <RouterLink to="/catalog" class="chip">Catalog</RouterLink>
      <RouterLink v-for="c in categories" :key="c.slug" :to="`/catalog/${c.slug}`" class="chip">
        {{ c.name }}
      </RouterLink>
    </div>
  </div>
</template>

<style scoped>
.not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-xl) var(--space-md);
  text-align: center;
}

.code {
  font-size: clamp(4rem, 14vw, 7rem);
  font-weight: 700;
  line-height: 1;
  color: hsla(160, 100%, 30%, 1);
  opacity: 0.85;
}

.path {
  max-width: 100%;
  padding: 2px 10px;
  border-radius: 6px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.85rem;
  color: var(--color-text-muted);
  background: var(--color-background-mute);
  overflow-wrap: anywhere;
}

.search {
  width: 100%;
  max-width: 480px;
  margin: var(--space-md) 0;
}

.links {
  justify-content: center;
}
</style>
