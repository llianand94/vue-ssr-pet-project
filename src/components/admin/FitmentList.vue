<script setup lang="ts">
import { computed } from 'vue'
import type { Vehicle } from '@/types/vehicle'

const props = defineProps<{ vehicles: Vehicle[]; removable?: boolean }>()
const emit = defineEmits<{ remove: [id: number] }>()

// one group per make + model, so a part that fits dozens of cars stays readable
const groups = computed(() => {
  const map = new Map<string, { title: string; items: Vehicle[] }>()
  for (const v of props.vehicles) {
    const key = `${v.makeSlug}/${v.modelSlug}`
    const group = map.get(key) ?? { title: `${v.make} ${v.model}`, items: [] }
    group.items.push(v)
    map.set(key, group)
  }
  return [...map.values()].sort((a, b) => a.title.localeCompare(b.title))
})

const years = (v: Vehicle) => `${v.yearFrom}–${v.yearTo ?? 'now'}`
</script>

<template>
  <p v-if="!groups.length" class="muted">No vehicles linked</p>
  <ul v-else class="groups">
    <li v-for="g in groups" :key="g.title">
      <details>
        <summary>
          {{ g.title }} <span class="muted">({{ g.items.length }})</span>
        </summary>
        <ul class="items">
          <li v-for="v in g.items" :key="v.id">
            <span>{{ v.generation }} · {{ years(v) }} · {{ v.engine }}</span>
            <button
              v-if="removable"
              class="remove"
              type="button"
              :aria-label="`Remove ${g.title} ${v.generation} ${v.engine}`"
              @click="emit('remove', v.id)"
            >
              ×
            </button>
          </li>
        </ul>
      </details>
    </li>
  </ul>
</template>

<style scoped>
.groups,
.items {
  margin: 0;
  padding: 0;
  list-style: none;
}

.groups {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.groups > li {
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
}

summary {
  cursor: pointer;
}

.items {
  margin-top: var(--space-sm);
  color: var(--color-text-muted);
}

.items li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-sm);
}

.remove {
  padding: 0 10px;
  border: 1px solid var(--color-border-hover);
  border-radius: 8px;
  font-size: 1.1rem;
  color: var(--color-text);
  background: transparent;
  cursor: pointer;
}
</style>
