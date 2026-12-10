<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { getAdminStats } from '@/api/admin'
import { useAuthStore } from '@/stores/auth'
import type { AdminStats } from '@/types/adminStats'
import { MISSING_KINDS, MISSING_LABELS } from '@/utils/adminMissing'
import { barPercent, relativeDate } from '@/utils/adminDashboard'

const auth = useAuthStore()
const stats = ref<AdminStats | null>(null)
const loading = ref(true)
const failed = ref(false)
let requestId = 0

const attention = MISSING_KINDS.map((kind) => ({ kind, label: MISSING_LABELS[kind] }))

const maxCount = computed(() => Math.max(0, ...(stats.value?.categories.map((c) => c.count) ?? [])))

// admin is client-only, so loading on mount is enough; only the latest request may set the state
async function load() {
  const id = ++requestId
  loading.value = true
  failed.value = false
  try {
    const result = await getAdminStats()
    if (id !== requestId) return
    stats.value = result
  } catch (e) {
    if (id !== requestId) return
    console.error(e)
    failed.value = true
  } finally {
    if (id === requestId) loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <section class="page">
    <header>
      <h1>Dashboard</h1>
      <p class="muted">Signed in as {{ auth.user?.email ?? 'admin' }}</p>
    </header>

    <nav class="toolbar" aria-label="Quick actions">
      <RouterLink
        v-if="!auth.readOnly"
        :to="{ name: 'admin-part-new', query: { from: '/admin' } }"
        class="btn"
      >New part</RouterLink>
      <RouterLink :to="{ path: '/admin/parts', query: { from: '/admin' } }" class="action">
        Catalog<span v-if="stats" class="count">{{ stats.total }}</span>
      </RouterLink>
      <RouterLink
        v-if="!auth.readOnly"
        :to="{ path: '/admin/import', query: { from: '/admin' } }"
        class="action"
      >Import CSV</RouterLink>
    </nav>

    <div v-if="loading && !stats" role="status" aria-label="Loading" class="loading">
      <section class="block-section" aria-hidden="true">
        <h2>Needs attention</h2>
        <div class="cards small">
          <div v-for="a in attention" :key="a.kind" class="card tile attn">
            <span class="tile-label"><span class="sk">{{ a.label }}</span></span>
            <strong class="value"><span class="sk">00</span></strong>
            <span class="tile-badge sk">✓ All good</span>
          </div>
        </div>
      </section>

      <section class="block-section" aria-hidden="true">
        <h2>By category</h2>
        <ul class="rows">
          <li v-for="n in 4" :key="n">
            <div class="row">
              <span class="name"><span class="sk">Category name</span></span>
              <span class="bar"></span>
              <span class="count"><span class="sk">00</span></span>
            </div>
          </li>
        </ul>
      </section>

      <section class="block-section" aria-hidden="true">
        <h2>Recently changed</h2>
        <ul class="rows">
          <li v-for="n in 5" :key="n">
            <div class="row recent">
              <span class="name"><span class="sk">Part name and number</span></span>
              <span class="sk">Brand</span>
              <span class="sk">2 days ago</span>
            </div>
          </li>
        </ul>
      </section>
    </div>

    <div v-else-if="failed && !stats" class="status" role="alert">
      <p>Could not load the dashboard.</p>
      <button type="button" class="btn" :disabled="loading" @click="load">Try again</button>
    </div>

    <template v-else-if="stats">
      <div v-if="failed" class="status" role="alert">
        <p>Could not refresh the dashboard.</p>
        <button type="button" class="btn" :disabled="loading" @click="load">Try again</button>
      </div>

      <section aria-labelledby="attention-title" class="block-section">
        <h2 id="attention-title">Needs attention</h2>
        <div class="cards small">
          <RouterLink
            v-for="a in attention"
            :key="a.kind"
            :to="{ path: '/admin/parts', query: { missing: a.kind, from: '/admin' } }"
            class="card tile attn"
            :class="stats.missing[a.kind] > 0 ? 'warn' : 'ok'"
          >
            <span class="tile-label">{{ a.label }}</span>
            <strong class="value">{{ stats.missing[a.kind] }}</strong>
            <span v-if="stats.missing[a.kind] > 0" class="tile-badge">Review →</span>
            <span v-else class="tile-badge">✓ All good</span>
          </RouterLink>
        </div>
      </section>

      <section aria-labelledby="categories-title" class="block-section">
        <h2 id="categories-title">By category</h2>
        <p v-if="!stats.categories.length" class="muted">No categories yet.</p>
        <ul v-else class="rows">
          <li v-for="c in stats.categories" :key="c.id">
            <RouterLink
              :to="{ path: '/admin/parts', query: { category: c.slug, from: '/admin' } }"
              class="row"
            >
              <span class="name">{{ c.name }}</span>
              <span class="bar" aria-hidden="true">
                <span class="fill" :style="{ width: barPercent(c.count, maxCount) + '%' }"></span>
              </span>
              <span class="count">{{ c.count }}</span>
            </RouterLink>
          </li>
        </ul>
      </section>

      <section aria-labelledby="recent-title" class="block-section">
        <h2 id="recent-title">Recently changed</h2>
        <p v-if="!stats.recent.length" class="muted">Nothing yet.</p>
        <ul v-else class="rows">
          <li v-for="p in stats.recent" :key="p.id">
            <RouterLink
              :to="{ name: 'admin-part', params: { id: p.id }, query: { from: '/admin' } }"
              class="row recent"
            >
              <span class="name">{{ p.name }}</span>
              <span class="muted">{{ p.brand }}</span>
              <time class="muted" :datetime="p.updatedAt">{{ relativeDate(p.updatedAt) }}</time>
            </RouterLink>
          </li>
        </ul>
      </section>
    </template>
  </section>
</template>

<style scoped>
/* one compact row; on a narrow screen the buttons wrap */
.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-sm);
}

.toolbar .btn,
.action {
  display: inline-flex;
  align-items: center;
  gap: var(--space-sm);
  padding: 8px 20px;
  border-radius: 8px;
  line-height: 1.4;
}

/* the quiet buttons: outlined, green on hover */
.action {
  border: 1px solid var(--color-border-hover);
  color: var(--color-text);
  text-decoration: none;
  transition:
    border-color 0.2s,
    color 0.2s;
}

.action .count {
  padding: 0 8px;
  border-radius: 999px;
  font-size: 0.85rem;
  color: var(--color-text-muted);
  background: var(--color-background-mute);
}

@media (hover: hover) {
  .action:hover {
    background-color: transparent;
    border-color: hsla(160, 100%, 30%, 1);
    color: hsla(160, 100%, 25%, 1);
  }
}

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: var(--space-md);
}

.cards.small {
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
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

/* a clickable card: the global link color and hover wash are not wanted on a card */
.tile {
  position: relative;
  gap: var(--space-xs);
  color: var(--color-text);
  text-decoration: none;
  transition:
    border-color 0.2s,
    box-shadow 0.2s,
    transform 0.2s;
}

.tile-label {
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-text-muted);
}

/* "needs attention" cards: calm when there is nothing to do, amber when there is */
/* three rows (label, number, badge) shared by the cards of one line (subgrid):
   a label that wraps pushes every number and badge of that line down together */
.attn {
  display: grid;
  grid-row: span 3;
  grid-template-rows: subgrid;
  row-gap: 2px;
  padding: var(--space-md) var(--space-lg);
}

.attn .tile-label {
  text-transform: none;
  letter-spacing: 0;
  font-size: 0.9rem;
}

.attn .tile-label::first-letter {
  text-transform: uppercase;
}

.tile-badge {
  align-self: end;
  justify-self: start;
  margin-top: var(--space-xs);
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 600;
}

.attn.warn {
  border-color: hsla(38, 90%, 45%, 0.45);
  background: hsla(38, 95%, 55%, 0.1);
}

.attn.warn .value {
  color: hsl(30, 90%, 32%);
}

.attn.warn .tile-badge {
  color: hsl(30, 90%, 28%);
  background: hsla(38, 95%, 55%, 0.28);
}

.attn.ok .value {
  color: var(--color-text-muted);
}

.attn.ok .tile-badge {
  color: hsla(160, 100%, 25%, 1);
  background: hsla(160, 100%, 37%, 0.12);
}

.block-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.rows {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  margin: 0;
  padding: 0;
  list-style: none;
}

.row {
  display: grid;
  grid-template-columns: minmax(100px, 200px) 1fr auto;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-background-soft);
  color: var(--color-text);
  text-decoration: none;
}

.row.recent {
  grid-template-columns: 1fr auto auto;
}

.name {
  overflow-wrap: anywhere;
}

.bar {
  height: 8px;
  border-radius: 999px;
  background: var(--color-background-mute);
  overflow: hidden;
}

.fill {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: hsla(160, 100%, 30%, 1);
}

.count {
  min-width: 2ch;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

/* a placeholder: the real text is kept (it gives the size) but not shown */
.loading {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
  /* placeholders are not buttons: no hover, no clicks */
  pointer-events: none;
  user-select: none;
}

.sk {
  border-radius: 4px;
  color: transparent;
  background: var(--color-background-mute);
  animation: pulse 1.4s ease-in-out infinite;
}

.tile-badge.sk {
  /* the real badge is a pill with a tint; here it is one grey pill */
  border-radius: 999px;
}

@keyframes pulse {
  50% {
    opacity: 0.45;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sk {
    animation: none;
  }
}

@media (max-width: 600px) {
  .row {
    grid-template-columns: 1fr auto;
  }

  .row .bar {
    grid-column: 1 / -1;
    grid-row: 2;
  }

  .row.recent {
    grid-template-columns: 1fr auto;
  }
}

@media (hover: hover) {
  .tile:hover {
    background-color: var(--color-background);
    border-color: hsla(160, 100%, 30%, 1);
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
    transform: translateY(-2px);
  }

  .attn.warn:hover {
    background-color: hsla(38, 95%, 55%, 0.14);
    border-color: hsl(38, 90%, 45%);
  }

  .row:hover {
    border-color: var(--color-border-hover);
  }
}

@media (prefers-reduced-motion: reduce) {
  .tile {
    transition: none;
  }

  .tile:hover {
    transform: none;
  }
}
</style>
