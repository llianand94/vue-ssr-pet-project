import type { Option, Vehicle, VehicleFilter } from '@/types/vehicle'

// mock data until parts-api exists; only this file changes when the real API appears
export const VEHICLES: Vehicle[] = [
  { id: 'v1', make: 'Volkswagen', makeSlug: 'volkswagen', model: 'Golf', modelSlug: 'golf', generation: 'VII', yearFrom: 2012, yearTo: 2019, engine: '1.6 TDI' },
  { id: 'v2', make: 'Volkswagen', makeSlug: 'volkswagen', model: 'Golf', modelSlug: 'golf', generation: 'VIII', yearFrom: 2019, yearTo: null, engine: '2.0 TDI' },
  { id: 'v3', make: 'Volkswagen', makeSlug: 'volkswagen', model: 'Passat', modelSlug: 'passat', generation: 'B8', yearFrom: 2014, yearTo: 2023, engine: '2.0 TDI' },
  { id: 'v4', make: 'BMW', makeSlug: 'bmw', model: '3 Series', modelSlug: '3-series', generation: 'F30', yearFrom: 2011, yearTo: 2019, engine: '320d' },
  { id: 'v5', make: 'BMW', makeSlug: 'bmw', model: '3 Series', modelSlug: '3-series', generation: 'G20', yearFrom: 2018, yearTo: null, engine: '320d' },
  { id: 'v6', make: 'BMW', makeSlug: 'bmw', model: 'X5', modelSlug: 'x5', generation: 'G05', yearFrom: 2018, yearTo: null, engine: 'xDrive30d' },
  { id: 'v7', make: 'Toyota', makeSlug: 'toyota', model: 'Corolla', modelSlug: 'corolla', generation: 'E210', yearFrom: 2018, yearTo: null, engine: '1.8 Hybrid' },
  { id: 'v8', make: 'Toyota', makeSlug: 'toyota', model: 'Camry', modelSlug: 'camry', generation: 'XV70', yearFrom: 2017, yearTo: null, engine: '2.5' },
]

const unique = (items: Option[]): Option[] => [
  ...new Map(items.map((o) => [o.slug, o])).values(),
]

export async function getMakes(): Promise<Option[]> {
  return unique(VEHICLES.map((v) => ({ slug: v.makeSlug, name: v.make })))
}

export async function getModels(makeSlug: string): Promise<Option[]> {
  return unique(
    VEHICLES.filter((v) => v.makeSlug === makeSlug).map((v) => ({ slug: v.modelSlug, name: v.model })),
  )
}

// every make/model pair, for the sitemap
export async function getAllModels(): Promise<{ make: string; model: string }[]> {
  const seen = new Set<string>()
  const result: { make: string; model: string }[] = []
  for (const v of VEHICLES) {
    const key = `${v.makeSlug}/${v.modelSlug}`
    if (!seen.has(key)) {
      seen.add(key)
      result.push({ make: v.makeSlug, model: v.modelSlug })
    }
  }
  return result
}

// every generation and engine of one model
export async function getVehicles(makeSlug: string, modelSlug: string): Promise<Vehicle[]> {
  return VEHICLES.filter((v) => v.makeSlug === makeSlug && v.modelSlug === modelSlug)
}

// shared with the parts API, which needs it to apply fitment
export function vehiclesMatching(f: VehicleFilter): Vehicle[] {
  return VEHICLES.filter(
    (v) =>
      (!f.make || v.makeSlug === f.make) &&
      (!f.model || v.modelSlug === f.model) &&
      (!f.vehicleId || v.id === f.vehicleId),
  )
}
