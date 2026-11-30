<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { getParts } from '@/api/parts'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const partsTotal = ref<number | null>(null)

// admin is client-only, so loading on mount is enough; a failure just shows a dash
onMounted(async () => {
  try {
    partsTotal.value = (await getParts({ page: 1 })).total // TODO enable admin api call then
  } catch (e) {
    console.error(e)
  }
})
</script>

<template>
  <section class="page">
    <h1>Dashboard</h1>
    <p class="muted">Signed in as {{ auth.user?.email ?? 'admin' }}</p>

    <div class="cards">
      <RouterLink to="/admin/parts" class="card link">
        <span class="label muted">Parts</span>
        <strong class="value">{{ partsTotal ?? '—' }}</strong>
        <span class="muted">Manage the catalog</span>
      </RouterLink>

      <div class="card disabled" aria-disabled="true">
        <span class="label muted">Import</span>
        <strong class="value">CSV</strong>
        <span class="muted">Coming soon</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: var(--space-md);
}

.card {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.value {
  color: var(--color-heading);
  font-size: 1.75rem;
}

.card.disabled {
  opacity: 0.6;
}

@media (hover: hover) {
  .card.link:hover {
    border-color: var(--color-border-hover);
  }
}
</style>
