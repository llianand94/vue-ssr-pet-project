export interface Part {
  id: string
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
