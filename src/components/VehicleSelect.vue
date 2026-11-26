<script setup lang="ts">
import { computed, onMounted, onServerPrefetch, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useVehicleStore } from '@/stores/vehicles'
import { useMyVehicleStore } from '@/stores/myVehicle'
import { UNAVAILABLE_TEXT } from '@/config/messages'

// default: the selects open the vehicle page (/vehicle/:make/:model).
// `quiet`: no error text here, the page shows its own (e.g. the results block)
// `filter`: they narrow the current list through ?make=&model= instead
const props = defineProps<{ filter?: boolean; quiet?: boolean }>()

const route = useRoute()
const router = useRouter()
const store = useVehicleStore()
const mine = useMyVehicleStore()

const fromUrl = (): [string, string] => {
  const q = props.filter ? route.query : route.params
  return [String(q.make ?? '') || (mine.make ?? ''), String(q.model ?? '') || (mine.model ?? '')]
}

// initial values come from the URL, so server HTML and client render match
const make = ref(fromUrl()[0])
const model = ref(fromUrl()[1])

const models = computed(() => store.modelsByMake[make.value] ?? [])
const error = computed(() => store.error)

async function loadReference() {
  await store.fetchMakes()
  if (make.value) await store.fetchModels(make.value)
}

onServerPrefetch(loadReference)
onMounted(loadReference)

// a new make invalidates the chosen model
// (when the make comes from the URL, a model that belongs to it is kept)
watch(make, async (m) => {
  if (m) await store.fetchModels(m)
  if (!models.value.some((x) => x.slug === model.value)) model.value = ''
})
// the URL changed (Back/Forward or a link): keep the selects in sync
watch(fromUrl, ([m, md]) => {
  make.value = m
  model.value = md
})

const ready = computed(() => !!make.value && !!model.value)
const active = computed(
  () => !!route.query.make || !!route.query.model || (!!mine.make && !!mine.model),
)
const submit = () => {
  if (!ready.value) return
  // display name for the "Your car" hint; slugs are the fallback
  const makeName = store.makes.find((x) => x.slug === make.value)?.name ?? make.value
  const modelName = models.value.find((x) => x.slug === model.value)?.name ?? model.value
  mine.set(make.value, model.value, `${makeName} ${modelName}`)
  if (!props.filter) return void router.push(`/vehicle/${make.value}/${model.value}`)
  // keep q / limit, go back to the first page
  const { page, ...rest } = route.query
  router.push({ path: route.path, query: { ...rest, make: make.value, model: model.value } })
}
const clear = () => {
  const { page, make: m, model: md, ...rest } = route.query
  mine.clear()
  router.push({ path: route.path, query: rest })
}
</script>

<template>
  <p v-if="error && !quiet" class="status">{{ UNAVAILABLE_TEXT }}<button type="button" class="btn" @click="loadReference">Try again</button></p>
  <form v-if="!error" class="form-row" @submit.prevent="submit">
    <select v-model="make" aria-label="Make">
      <option value="">Make</option>
      <option v-for="m in store.makes" :key="m.slug" :value="m.slug">{{ m.name }}</option>
    </select>
    <select v-model="model" :disabled="!make" aria-label="Model">
      <option value="">Model</option>
      <option v-for="m in models" :key="m.slug" :value="m.slug">{{ m.name }}</option>
    </select>
    <button type="submit" :disabled="!ready">{{ filter ? 'Apply' : 'Show parts' }}</button>
    <button v-if="filter && active" type="button" class="secondary" @click="clear">Clear</button>
  </form>
</template>
