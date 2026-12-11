<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const router = useRouter()
const auth = useAuthStore()

async function logout() {

  await auth.logout();

  router.push({ name: 'admin-login' })
}
</script>

<template>
  <header class="app-header">
    <RouterLink to="/admin" class="brand">
      <span class="logo" aria-hidden="true">⚙</span>
      Admins Dashboard
    </RouterLink>

    <nav class="main-nav" aria-label="Main">
      <RouterLink to="/admin/parts">Parts</RouterLink>
      <RouterLink v-if="!auth.readOnly" to="/admin/import">Import</RouterLink>
      <span v-if="auth.readOnly" class="demo-badge" title="This account can look but not change">Demo · read-only</span>
      <!-- plain link: the public site is server-rendered, so load it from the server -->
      <a href="/">View site</a>
      <button class="logout" type="button" @click="logout">
        <svg class="icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <path d="M16 17l5-5-5-5" />
          <path d="M21 12H9" />
        </svg>
        Logout
      </button>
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

.demo-badge {
  padding: 4px 12px;
  border: 1px dashed var(--color-border-hover);
  border-radius: 999px;
  color: var(--color-text-muted);
  font-size: 0.875rem;
}

.main-nav .logout {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-left: var(--space-sm);
  padding: 4px 14px;
  border: 1px solid var(--color-border-hover);
  border-radius: 999px;
  color: var(--color-text);
  background: none;
  font: inherit;
  cursor: pointer;
}

.main-nav .logout:focus-visible {
  outline: 2px solid #c0392b;
  outline-offset: 2px;
}

.main-nav a.router-link-active {
  border-color: var(--color-border-hover);
  background: var(--color-background);
}

@media (hover: hover) {
  .main-nav a:hover {
    border-color: var(--color-border-hover);
  }

  .main-nav .logout:hover {
    border-color: #c0392b;
    color: #c0392b;
    background: rgba(192, 57, 43, 0.08);
  }

  .brand:hover {
    background: none;
  }
}
</style>
