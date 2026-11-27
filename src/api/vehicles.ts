import type { Option, Vehicle, VehicleFilter } from '@/types/vehicle'
import { apiCall } from './http'

export async function getMakes(): Promise<Option[]> {
  return apiCall<Option[]>('/vehicles/makes')
}

export async function getModels(makeSlug: string): Promise<Option[]> {
  return apiCall<Option[]>(`/vehicles/makes/${encodeURIComponent(makeSlug)}/models`)
}

// every make/model pair, for the sitemap
export async function getAllModels(): Promise<{ make: string; model: string }[]> {
  const seen = new Set<string>()
  const vehicles = await apiCall<Vehicle[]>('/vehicles');;
  const result: { make: string; model: string }[] = []
  for (const v of vehicles) {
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
  return apiCall<Vehicle[]>(`/vehicles`, { query: { make: makeSlug, model: modelSlug } });
}