// "parts that lack this data": the ?missing= filter of the admin parts list
export const MISSING_KINDS = ['price', 'numbers', 'specs', 'vehicles'] as const
export type MissingKind = (typeof MISSING_KINDS)[number]

export const MISSING_LABELS: Record<MissingKind, string> = {
  price: 'no price',
  numbers: 'no part numbers',
  specs: 'no specifications',
  vehicles: 'no vehicles',
}

// anything but a known kind means no filter
export function parseMissing(value: unknown): MissingKind | null {
  return typeof value === 'string' && (MISSING_KINDS as readonly string[]).includes(value)
    ? (value as MissingKind)
    : null
}
