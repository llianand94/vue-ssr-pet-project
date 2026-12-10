export interface AdminStats {
  total: number
  missing: { price: number; numbers: number; specs: number; vehicles: number }
  categories: { id: number; slug: string; name: string; count: number }[]
  recent: { id: number; slug: string; name: string; brand: string; updatedAt: string }[]
}
