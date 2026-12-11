<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Vehicle } from '@/types/vehicle'

const props = defineProps<{
  vehicles: Vehicle[]
  // the visitor's own vehicle (cookie): its group is marked and comes first
  mine?: { make?: string; model?: string }
}>()

// groups shown before "Show all"; the rest stays in the page (hidden), so it is still indexed
const SHOWN = 6
const showAll = ref(false)

// one group per make + model, so a part that fits dozens of cars stays readable
const groups = computed(() => {
  const map = new Map<string, { title: string; make: string; model: string; items: Vehicle[]; mine: boolean }>()
  for (const v of props.vehicles) {
    const key = `${v.makeSlug}/${v.modelSlug}`
    const group = map.get(key) ?? {
      title: `${v.make} ${v.model}`,
      make: v.makeSlug,
      model: v.modelSlug,
      items: [],
      mine: v.makeSlug === props.mine?.make && v.modelSlug === props.mine?.model,
    }
    group.items.push(v)
    map.set(key, group)
  }
  return [...map.values()].sort(
    (a, b) => Number(b.mine) - Number(a.mine) || a.title.localeCompare(b.title),
  )
})

const years = (v: Vehicle) => `${v.yearFrom}–${v.yearTo ?? 'now'}`
</script>

<template>
  <section v-if="groups.length" class="card fitment" aria-labelledby="fitment-title">
    <h2 id="fitment-title">
      Fits these vehicles <span class="muted">({{ vehicles.length }})</span>
    </h2>
    <ul class="groups">
      <li v-for="(g, i) in groups" :key="g.title" class="group" :hidden="!showAll && i >= SHOWN">
        <div class="head">
          <RouterLink :to="`/vehicle/${g.make}/${g.model}`" class="name">{{ g.title }}</RouterLink>
          <span v-if="g.mine" class="chip active">Your car</span>
        </div>
        <ul class="items">
          <li v-for="v in g.items" :key="v.id" class="muted">
            {{ v.generation }} · {{ years(v) }} · {{ v.engine }}
          </li>
        </ul>
      </li>
    </ul>
    <button v-if="groups.length > SHOWN && !showAll" class="more" type="button" @click="showAll = true">
      Show all {{ groups.length }} models
    </button>
  </section>
</template>

<style scoped>
.fitment {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.groups,
.items {
  margin: 0;
  padding: 0;
  list-style: none;
}

.groups {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: var(--space-sm);
}

.group {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-background);
}

.group[hidden] {
  display: none;
}

.head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-sm);
}

.name {
  font-weight: 600;
}

.items {
  font-size: 0.9rem;
}

.more {
  align-self: flex-start;
  padding: 6px 14px;
  border: 1px solid var(--color-border-hover);
  border-radius: 8px;
  background: transparent;
  color: var(--color-text);
  font: inherit;
  cursor: pointer;
}

@media (hover: hover) {
  .more:hover {
    border-color: hsla(160, 100%, 30%, 1);
  }
}
</style>
