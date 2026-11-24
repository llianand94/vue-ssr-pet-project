<script setup lang="ts">
import { useMyVehicleStore } from '@/stores/myVehicle'
import { useVehicleStore } from '@/stores/vehicles';
import { computed, onMounted } from 'vue';

// the car remembered in the cookie; it is in the store already on the server
const mine = useMyVehicleStore()
const vehicleStore = useVehicleStore()
const displayName = computed(() => mine.label || `${mine.make} ${mine.model}`)

onMounted(async () => {
  if (mine.label || !mine.make || !mine.model) return
  await vehicleStore.fetchVehicles(mine.make, mine.model)
  const v = vehicleStore.vehiclesByModel[`${mine.make}/${mine.model}`]?.[0]
  if (v) mine.$patch({ label: `${v.make} ${v.model}` })
})
</script>

<template>
  <span v-if="mine.make && mine.model" class="my-vehicle">
    <RouterLink :to="`/vehicle/${mine.make}/${mine.model}`" :title="`Parts for ${displayName}`">
      Your car: <strong> {{ displayName }}</strong>
    </RouterLink>
    <button type="button" aria-label="Forget my car" title="Forget my car" @click="mine.clear()">
      ×
    </button>
  </span>
</template>

<style scoped>
.my-vehicle {
  display: inline-flex;
  /* link and button fill the full height, so their hover background reaches the pill's edges */
  align-items: stretch;
  border: 1px solid hsla(160, 100%, 30%, 1);
  border-radius: 999px;
  background: hsla(160, 100%, 37%, 0.12);
  /* the hover highlight of the link and the button is clipped to the rounded shape */
  overflow: hidden;
}

a {
  display: inline-flex;
  align-items: center;
  gap: 0.35em;
  /* flex items drop the plain space between "Your car:" and the label */
  padding: 4px 6px 4px 14px;
  color: var(--color-text);
}

button {
  display: inline-flex;
  align-items: center;
  padding: 0 12px 0 6px;
  border: 0;
  font: inherit;
  line-height: 1;
  color: var(--color-text-muted);
  background: none;
  cursor: pointer;
}

/* the global `a:hover` paints a square background: replace it inside the pill */
@media (hover: hover) {

  a:hover,
  button:hover {
    color: var(--color-text);
    background: hsla(160, 100%, 37%, 0.2);
  }
}

button:focus-visible,
a:focus-visible {
  outline-offset: -2px;
}
</style>
