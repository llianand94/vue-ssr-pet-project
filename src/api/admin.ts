import type { AdminStats } from "@/types/adminStats";
import type { PartsPage } from "@/types/catalog";
import type { AdminPart, AdminPartPatch, AdminPartUpdate, ImportResult } from "@/types/part";
import { apiCall, ApiError } from "./http";

// admin requests carry the session cookie; public ones do not

// the whole list, or a search over name, brand, slug and part numbers when q is given.
// The part number of an item is the one that matched. A 401 sends the admin to the login page
export function getAdminParts(params: {
  q?: string;
  category?: string;
  missing?: "price" | "numbers" | "specs" | "vehicles";
  page?: number;
  limit?: number;
}): Promise<PartsPage> {
  return apiCall<PartsPage>("/admin/parts", { query: params, credentials: "include" });
}

export async function getAdminPart(id: number): Promise<AdminPart | null> {
  try {
    return await apiCall<AdminPart>(`/admin/parts/${id}`, { credentials: "include" });
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

// body: only the changed fields. The API answers 204: the form already holds what was saved
export function updateAdminPart(id: number, body: AdminPartPatch): Promise<void> {
  return apiCall<void>(`/admin/parts/${id}`, {
    method: "PATCH",
    body,
    credentials: "include",
    // keep the page and the unsaved edits when the session has expired
    onUnauthorized: "banner",
  });
}

export function createAdminPart(body: AdminPartUpdate): Promise<AdminPart> {
  return apiCall<AdminPart>("/admin/parts", {
    method: "POST",
    body,
    credentials: "include",
    onUnauthorized: "banner",
  });
}

export function deleteAdminPart(id: number): Promise<void> {
  return apiCall<any>(`/admin/parts/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
}

// the file goes in the "file" field; up to 5000 rows are saved one by one, so the wait is long
export function importParts(file: File): Promise<ImportResult> {
  const formData = new FormData();
  formData.append("file", file);
  return apiCall<ImportResult>("/admin/import", {
    method: "POST",
    formData,
    credentials: "include",
    timeoutMs: 120_000,
    onUnauthorized: "banner",
  });
}

export function getAdminStats(): Promise<AdminStats> {
  return apiCall<AdminStats>("/admin/stats", { credentials: "include" });
}
