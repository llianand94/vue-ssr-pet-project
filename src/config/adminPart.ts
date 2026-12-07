import type { AdminPart, AdminPartUpdate } from "@/types/part";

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

// "Oil filter MANN" -> "oil-filter-mann": the shape the API accepts for a slug
// (accents are dropped; letters outside a-z, e.g. Cyrillic, are not transliterated)
export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 191)
    .replace(/^-+|-+$/g, "");
}

// same rule as the API: "0 986-494 105" and "0986494105" are one number
export const normalizeNumber = (s: string) => s.toUpperCase().replace(/[\s\-/.]/g, "");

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
    vehicleIds: (f.vehicles ?? []).map((v) => v.id).sort((a, b) => a - b),
  };
}
