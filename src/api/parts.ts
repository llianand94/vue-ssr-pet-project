import type { Part } from '@/types/part'

// mock data until parts-api exists; only this file changes when the real API appears
const MOCK_PARTS: Part[] = [
  {
    id: '1',
    slug: 'brake-pads-bosch',
    name: 'Front brake pads',
    brand: 'Bosch',
    description: 'Front brake pad set',
    partNumber: '0 986 494 105',
    price: 49.9,
  },
  {
    id: '2',
    slug: 'oil-filter-mann',
    name: 'Oil filter',
    brand: 'MANN-FILTER',
    description: 'Spin-on oil filter',
    partNumber: 'W 712/95',
    price: null,
  },
]

export async function getPart(slug: string): Promise<Part | null> {
  await new Promise((resolve) => setTimeout(resolve, 100)) // simulate network, TODO
  return MOCK_PARTS.find((p) => p.slug === slug) ?? null
}
