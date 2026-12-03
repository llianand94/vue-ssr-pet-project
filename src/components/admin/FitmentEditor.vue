<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useVehicleStore } from '@/stores/vehicles'
import type { Vehicle } from '@/types/vehicle'
import FitmentList from './FitmentList.vue'

const model = defineModel<Vehicle[]>({ required: true })

const store = useVehicleStore()
const { makes, modelsByMake, vehiclesByModel, error } = storeToRefs(store)

const make = ref('')
const modelSlug = ref('')

store.fetchMakes()

watch(make, (m) => {
  modelSlug.value = ''
  if (m) store.fetchModels(m)
})
watch(modelSlug, (m) => {
  if (m) store.fetchVehicles(make.value, m)
})

const models = computed(() => modelsByMake.value[make.value] ?? [])
const candidates = computed(() => vehiclesByModel.value[`${make.value}/${modelSlug.value}`] ?? [])
const isAdded = (v: Vehicle) => model.value.some((x) => x.id === v.id)

function add(v: Vehicle) {
  if (!isAdded(v)) model.value = [...model.value, v]
}
function remove(id: number) {
  model.value = model.value.filter((v) => v.id !== id)
}
</script>

<template>
  <div class="editor">
    <FitmentList :vehicles="model" removable @remove="remove" />

    <div class="picker">
      <p class="muted">Add a vehicle</p>
      <p v-if="error" class="muted">Vehicles are unavailable, try again later.</p>
      <div class="form-row">
        <select v-model="make" aria-label="Make">
          <option value="">Make</option>
          <option v-for="m in makes" :key="m.slug" :value="m.slug">{{ m.name }}</option>
        </select>
        <select v-model="modelSlug" :disabled="!make" aria-label="Model">
          <option value="">Model</option>
          <option v-for="m in models" :key="m.slug" :value="m.slug">{{ m.name }}</option>
        </select>
      </div>

      <ul v-if="candidates.length" class="candidates">
        <li v-for="v in candidates" :key="v.id">
          <span>{{ v.generation }} · {{ v.yearFrom }}–{{ v.yearTo ?? 'now' }} · {{ v.engine }}</span>
          <button class="btn" type="button" :disabled="isAdded(v)" @click="add(v)">
            {{ isAdded(v) ? 'Added' : 'Add' }}
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.editor,
.picker {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.candidates {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  margin: 0;
  padding: 0;
  list-style: none;
}

.candidates li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-sm);
}
</style>
