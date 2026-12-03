import type { AdminPart } from "@/types/part";
import { apiCall, ApiError } from "./http";

// admin requests carry the session cookie; public ones do not
export async function getAdminPart(id: number): Promise<AdminPart | null> {
  try {
    return await apiCall<AdminPart>(`/admin/parts/${id}`, { credentials: "include" });
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}
