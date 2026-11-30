<script setup lang="ts">
import MyVehicle from '@/components/MyVehicle.vue'

// shortcuts for manual testing; `import.meta.env.DEV` is false in a production
const isDev = import.meta.env.DEV
const DEV_LINKS = [
  { to: '/part/brake-pads-bosch', label: 'Existed part' },
  { to: '/dasdasd/brake-broken-route', label: 'Path to 404' },
]
</script>

<template>
  <header class="app-header">
    <RouterLink to="/" class="brand">
      <span class="logo" aria-hidden="true">⚙</span>
      Parts catalog
    </RouterLink>

    <nav class="main-nav" aria-label="Main">
      <MyVehicle />
      <RouterLink to="/catalog">Catalog</RouterLink>
      <RouterLink to="/search">Search</RouterLink>
      <template v-if="isDev">
        <!-- plain link: /admin is a separate (non-SSR) shell, so load it from the server -->
        <a href="/admin" class="dev">Admin</a>
        <RouterLink v-for="l in DEV_LINKS" :key="l.to" :to="l.to" class="dev">
          {{ l.label }}
        </RouterLink>
      </template>
    </nav>
  </header>
</template>

<style scoped>
.app-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-sm) var(--space-md);
  margin-bottom: var(--space-lg);
  padding: var(--space-md) var(--space-lg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-background-soft);
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: var(--space-sm);
  padding: 0;
  color: var(--color-heading);
  font-size: 1.25rem;
  font-weight: 600;
}

.logo {
  display: inline-grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  color: #fff;
  background: hsla(160, 100%, 30%, 1);
}

.main-nav {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}

.main-nav a {
  padding: 4px 14px;
  border: 1px solid transparent;
  border-radius: 999px;
  color: var(--color-text);
}

.main-nav a.router-link-active {
  border-color: var(--color-border-hover);
  background: var(--color-background);
}

/* for DEV only */
.main-nav a.dev {
  color: var(--color-text-muted);
  font-size: 0.85rem;
}

@media (hover: hover) {
  .main-nav a:hover {
    border-color: var(--color-border-hover);
  }
  .brand:hover {
    background: none;
  }
}
</style>
