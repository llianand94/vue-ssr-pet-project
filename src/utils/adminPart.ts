import type { AdminPart, AdminPartPatch, AdminPartUpdate } from "@/types/part";

// a blank part for the "new part" form
export const emptyPart = (): AdminPart => ({
  id: 0,
  slug: "",
  name: "",
  brand: "",
  description: "",
  price: null,
  categoryId: 0,
  specs: null,
  partNumbers: [],
  vehicles: [],
});

// what the API gets; also what "changed" is measured on, so both always agree
export function toPayload(f: AdminPart): AdminPartUpdate {
  return {
    slug: f.slug,
    name: f.name,
    brand: f.brand,
    description: f.description,
    // an emptied number input gives '', which means "price on request"
    price: (f.price as unknown) === "" || f.price === null ? null : Number(f.price),
    categoryId: f.categoryId,
    // always the whole set: [] clears the numbers, so never send it unless the form really holds none
    partNumbers: f.partNumbers.map((n) => n.trim()),
    // always the whole set; no pairs means null (the API clears the specs)
    specs: f.specs && Object.keys(f.specs).length ? f.specs : null,
    vehicleIds: (f.vehicles ?? []).map((v) => v.id).sort((a, b) => a - b),
  };
}

// the fields of `current` that differ from the `saved` state: what a PATCH needs to send.
// A set (part numbers, vehicles, specs) that changed is returned whole, because the API replaces it
export function changedFields(current: AdminPartUpdate, saved: AdminPartUpdate): AdminPartPatch {
  const changes: Record<string, unknown> = {};
  for (const key of Object.keys(current) as (keyof AdminPartUpdate)[]) {
    if (JSON.stringify(current[key]) !== JSON.stringify(saved[key])) changes[key] = current[key];
  }
  return changes as AdminPartPatch;
}

// specs are edited as rows: a name can be renamed, and half-typed rows can exist
export interface SpecRow {
  name: string;
  value: string;
}

export const MAX_SPECS = 50;
export const MAX_SPEC_NAME = 100;
export const MAX_SPEC_VALUE = 255;

export function specsToRows(specs: AdminPart["specs"]): SpecRow[] {
  return Object.entries(specs ?? {}).map(([name, value]) => ({ name, value: String(value) }));
}

// only complete rows count; null when there are none
export function rowsToSpecs(rows: SpecRow[]): Record<string, string> | null {
  const pairs = rows
    .map((r) => [r.name.trim(), r.value.trim()] as const)
    .filter(([name, value]) => name && value);
  return pairs.length ? Object.fromEntries(pairs) : null;
}

// what stops saving: a half-filled row, or the same name twice
export function specsProblem(rows: SpecRow[]): string | null {
  const seen = new Set<string>();
  for (const { name, value } of rows) {
    const n = name.trim();
    const v = value.trim();
    if (!n && !v) continue;
    if (!n || !v) return "Fill in both the name and the value of a specification, or remove it";
    if (seen.has(n.toLowerCase())) return `“${n}” is listed twice`;
    seen.add(n.toLowerCase());
  }
  return null;
}
