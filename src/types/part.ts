import type { Vehicle } from './vehicle'

export interface Part {
  id: number
  slug: string
  name: string
  brand: string
  description: string
  // string: numbers like "0 986 494 105" contain spaces, dashes and leading zeros
  partNumber: string
  // null = price on request
  price: number | null
  categorySlug: string
}
export interface PartDetail extends Part {
  partNumbers: string[]
  // the vehicles the part fits; [] when none are linked
  vehicles: Vehicle[]
  // name -> text; {} when there are none
  specs: Record<string, string>
}

// body of PATCH /admin/parts/:id; fitment is sent as ids
export interface AdminPartUpdate {
  slug: string
  name: string
  brand: string
  description: string
  price: number | null
  categoryId: number
  partNumbers?: string[]
  // the whole set; null clears it
  specs?: Record<string, string> | null
  vehicleIds: number[]
}

// PATCH sends only the fields that changed; a changed set (numbers, vehicles, specs) is still whole
export type AdminPartPatch = Partial<AdminPartUpdate>

// GET /admin/parts/:id
export interface AdminPart {
  id: number
  slug: string
  name: string
  brand: string
  description: string
  // null = price on request
  price: number | null
  categoryId: number
  specs: Record<string, string> | null
  partNumbers: string[]
  vehicles: Vehicle[] | null
}

export type ImportRowError = { row: number; message: string };

export type ImportResult = {
  created: number;
  updated: number;
  errors: ImportRowError[];
  // set only when the import stopped on an unexpected error: this row and the next ones are not saved
  stoppedAtRow?: number;
};
