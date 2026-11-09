import type { Category, PartsPage } from "@/types/catalog";
import type { Part } from "@/types/part";
import { normalizeLimit } from "@/config/catalog";

const TEMPLATES = [
  {
    category: "brakes",
    slug: "brake-pads",
    name: "Brake pads",
    brand: "Bosch",
  },
  {
    category: "filters",
    slug: "oil-filter",
    name: "Oil filter",
    brand: "MANN-FILTER",
  },
  { category: "engine", slug: "spark-plug", name: "Spark plug", brand: "NGK" },
  {
    category: "suspension",
    slug: "shock-absorber",
    name: "Shock absorber",
    brand: "Sachs",
  },
];

const GENERATED: Part[] = Array.from({ length: 15 }, (_, i) => {
  const t = TEMPLATES[i % TEMPLATES.length]!;
  const n = i + 3;
  return {
    id: String(n),
    slug: `${t.slug}-${n}`,
    name: `${t.name} #${n}`,
    brand: t.brand,
    description: `${t.name} for various models`,
    partNumber: `0 986 ${String(400 + i).padStart(3, "0")} 105`,
    price: i % 5 === 0 ? null : 10 + i * 3.5,
    categorySlug: t.category,
  };
});

// mock data until parts-api exists; only this file changes when the real API appears
const MOCK_PARTS: Part[] = [
  {
    id: "1",
    slug: "brake-pads-bosch",
    name: "Front brake pads",
    brand: "Bosch",
    description: "Front brake pad set",
    partNumber: "0 986 494 105",
    price: 49.9,
    categorySlug: "brakes",
  },
  {
    id: "2",
    slug: "oil-filter-mann",
    name: "Oil filter",
    brand: "MANN-FILTER",
    description: "Spin-on oil filter",
    partNumber: "W 712/95",
    price: null,
    categorySlug: "filters",
  },
];

const ALL_PARTS: Part[] = [...MOCK_PARTS, ...GENERATED];

// static for now; becomes an API call (getCategories) when parts-api exists
export const CATEGORIES: Category[] = [
  { slug: "brakes", name: "Brakes" },
  { slug: "filters", name: "Filters" },
  { slug: "engine", name: "Engine" },
  { slug: "suspension", name: "Suspension" },
];

// for the sitemap; becomes an API call (or a paginated export) later
export async function getAllPartSlugs(): Promise<string[]> {
  return ALL_PARTS.map((p) => p.slug);
}

export async function getPart(slug: string): Promise<Part | null> {
  await new Promise((resolve) => setTimeout(resolve, 100)); // simulate network, TODO
  return ALL_PARTS.find((p) => p.slug === slug) ?? null;
}

const normalize = (s: string) => s.toUpperCase().replace(/[\s\-/.]/g, "");

// shared by the list and the search; the API enforces page sizes itself,
// never trust the client
function paginate(list: Part[], page: number, limit?: number): PartsPage {
  const pageSize = normalizeLimit(limit);
  const start = (page - 1) * pageSize;
  return { items: list.slice(start, start + pageSize), total: list.length, page, pageSize };
}

// catalog listing: filter by category only
export async function getParts(params: {
  category?: string;
  page?: number;
  limit?: number;
}): Promise<PartsPage> {
  const { category, page = 1, limit } = params;
  const list = category ? ALL_PARTS.filter((p) => p.categorySlug === category) : ALL_PARTS;
  return paginate(list, page, limit);
}

// search: by normalized part number (prefix) or by name
export async function searchParts(params: {
  q: string;
  page?: number;
  limit?: number;
}): Promise<PartsPage> {
  const { q, page = 1, limit } = params;
  const nq = normalize(q);
  // nothing searchable (empty or only separators): never return the whole catalog
  if (!nq) return paginate([], page, limit);
  const lq = q.trim().toLowerCase();
  const list = ALL_PARTS.filter(
    (p) => normalize(p.partNumber).startsWith(nq) || p.name.toLowerCase().includes(lq),
  );
  return paginate(list, page, limit);
}
