import type { Category, PartsPage } from "@/types/catalog";
import type { Part } from "@/types/part";
import { normalizeLimit } from "@/config/catalog";
import type { VehicleFilter } from "@/types/vehicle";
import { apiCall, ApiError } from "./http";

export async function getCategories(): Promise<Category[]>{
  return apiCall<Category[]>('/categories');
}
// export const CATEGORIES: Category[] = await getCategories();

// for the sitemap; becomes an API call (or a paginated export) later
export async function getAllPartSlugs(): Promise<string[]> {
  // temporary hard limit setup. TODO create separated endpoint like /parts/slugs
  return (await apiCall<PartsPage>('/parts', { limit: 24})).items.map(p => p.slug); 
}

export async function getPart(slug: string): Promise<Part | null> {
  try {
    return await apiCall<Part>(`/parts/${encodeURIComponent(slug)}`);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

function paginate(list: Part[], page: number, limit?: number): PartsPage {
  const pageSize = normalizeLimit(limit);
  const start = (page - 1) * pageSize;
  return {
    items: list.slice(start, start + pageSize),
    total: list.length,
    page,
    pageSize,
  };
}

export async function getParts(params: {
  category?: string;
  vehicle?: VehicleFilter;
  page?: number;
  limit?: number;
}): Promise<PartsPage> {
  const { category, vehicle, page = 1, limit } = params;
  return apiCall<PartsPage>("/parts", { category, ...vehicle, page, limit });
}

export async function searchParts(params: {
  q: string;
  vehicle?: VehicleFilter;
  page?: number;
  limit?: number;
}): Promise<PartsPage> {
  const { q, vehicle, page = 1, limit } = params;
  if (params.q.trim() === "") return paginate([], page, limit);

  return apiCall<PartsPage>("/parts/search", { q, page, limit, ...vehicle });
}
