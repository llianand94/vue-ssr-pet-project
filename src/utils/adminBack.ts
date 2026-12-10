import { safeLocalPath } from "./safePath";

export interface AdminBack {
  to: string;
  label: string;
}

const PARTS: AdminBack = { to: "/admin/parts", label: "Parts" };

// where "← Back" of an admin page leads: the admin page it was opened from (?from=),
// otherwise the parts list. Only admin paths count, so ?from= cannot send anyone elsewhere
export function adminBack(raw: unknown, fallback: AdminBack = PARTS): AdminBack {
  const path = safeLocalPath(raw);
  if (!path) return fallback;
  const pathname = path.split(/[?#]/)[0] ?? "";
  if (pathname === "/admin") return { to: path, label: "Dashboard" };
  if (pathname === "/admin/parts") return { to: path, label: "Parts" };
  return fallback;
}
