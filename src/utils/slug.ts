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
