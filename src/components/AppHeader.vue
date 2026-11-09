<script setup lang="ts">
</script>

<template>
  <header class="app-header">
    <h2 class="title">
      <RouterLink to="/">Parts catalog</RouterLink>
    </h2>

    <nav class="main-nav">
      <RouterLink to="/">Home</RouterLink>
      <RouterLink to="/search">Search</RouterLink>
      <RouterLink to="/catalog/brakes">Catalog</RouterLink>
      <RouterLink to="/part/brake-pads-bosch">Existed parts</RouterLink>
      <!-- TODO remove then, DEV goal -->
      <RouterLink to="/dasdasd/brake-broken-route">Path to 404</RouterLink>
    </nav>
  </header>
</template>

<style scoped>
.app-header {
  margin-bottom: 1.5rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--color-border);
  line-height: 1.5;
}

.title {
  margin-bottom: 0.5rem;
  color: var(--color-heading);
}

.main-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
}
</style>
