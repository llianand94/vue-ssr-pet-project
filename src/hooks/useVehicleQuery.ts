import { computed } from 'vue'
import { useRoute } from 'vue-router'

// "fits my car" filter from the URL: ?make=bmw&model=3-series.
// One of the two alone means nothing, so the filter is active only with both.
export function useVehicleQuery() {
  const route = useRoute()
  const pick = (v: unknown) => (typeof v === 'string' && v ? v : undefined)

  const vehicle = computed(() => {
    const make = pick(route.query.make)
    const model = pick(route.query.model)
    return make && model ? { make, model } : undefined
  })
  // goes into the pagination links so the filter survives paging
  const extra = computed<Record<string, string>>(() => vehicle.value ?? {})

  return { vehicle, extra }
}
