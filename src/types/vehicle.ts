export interface Vehicle {
  id: string
  make: string
  makeSlug: string
  model: string
  modelSlug: string
  // generation / body code, for example "VII" or "F30"
  generation: string
  yearFrom: number
  // null = still in production
  yearTo: number | null
  engine: string
}

export interface Option {
  slug: string
  name: string
}

// which vehicles a list is limited to; every field narrows the match
export interface VehicleFilter {
  make?: string
  model?: string
  vehicleId?: string
}
