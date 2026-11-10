<script setup lang="ts">
import { computed, onMounted, onServerPrefetch, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useVehicleStore } from '@/stores/vehicles'

const route = useRoute()
const router = useRouter()
const store = useVehicleStore()

// initial values come from the URL, so server HTML and client render match
const make = ref(String(route.params.make ?? ''))
const model = ref(String(route.params.model ?? ''))

const models = computed(() => store.modelsByMake[make.value] ?? [])

async function loadReference() {
  await store.fetchMakes()
  if (make.value) await store.fetchModels(make.value)
}

onServerPrefetch(loadReference)
onMounted(loadReference)

// a new make invalidates the chosen model
watch(make, async (m) => {
  model.value = ''
  if (m) await store.fetchModels(m)
})
// the URL changed (Back/Forward or a link): keep the selects in sync
watch(
  () => [route.params.make, route.params.model],
  ([m, md]) => {
    make.value = String(m ?? '')
    model.value = String(md ?? '')
  },
)

const ready = computed(() => !!make.value && !!model.value)
const submit = () => {
  if (ready.value) router.push(`/vehicle/${make.value}/${model.value}`)
}
</script>

<template>
  <form class="form-row" @submit.prevent="submit">
    <select v-model="make" aria-label="Make">
      <option value="">Make</option>
      <option v-for="m in store.makes" :key="m.slug" :value="m.slug">{{ m.name }}</option>
    </select>
    <select v-model="model" :disabled="!make" aria-label="Model">
      <option value="">Model</option>
      <option v-for="m in models" :key="m.slug" :value="m.slug">{{ m.name }}</option>
    </select>
    <button type="submit" :disabled="!ready">Show parts</button>
  </form>
</template>
