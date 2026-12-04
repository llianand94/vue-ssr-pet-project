export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

// set once by the app: called when an authenticated (admin) request answers 401
let onUnauthorized: (() => void) | undefined;
export function setUnauthorizedHandler(fn: (() => void) | undefined) {
  onUnauthorized = fn;
}

export type ApiOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  query?: Record<string, string | number | undefined>;
  body?: object;
  credentials?: RequestCredentials;
  // false: on 401 do not run the global handler; the caller deals with it (a form with unsaved edits)
  handleUnauthorized?: boolean;
};

export async function apiCall<T>(
  path: string,
  { method = "GET", query = {}, body, credentials, handleUnauthorized = true }: ApiOptions = {}
): Promise<T> {
  const base = import.meta.env.VITE_API_URL?.replace(/\/$/, "");
  if (!base) throw new Error("VITE_API_URL is not set");

  const qs = new URLSearchParams(
    Object.entries(query)
      .filter(([, v]) => v !== undefined && v !== "")
      .map(([k, v]) => [k, String(v)])
  ).toString();
  const url = `${base}${path}${qs ? `?${qs}` : ""}`;

  const res = await fetch(url, {
    credentials,
    method,
    headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(5000),
  });
  // /auth/* answers 401 for ordinary reasons (wrong password, not logged in): not an expiry
  if (handleUnauthorized && res.status === 401 && credentials === "include" && !path.startsWith("/auth/"))
    onUnauthorized?.();
  if (!res.ok)
    throw new ApiError(res.status, `${method} ${path} failed: ${res.status}`);
  
  if (res.status === 204 ) return undefined as T;
  return res.json() as Promise<T>;
}
