export class ApiError extends Error {
  // `serverMessage`: the text the API sent in its error body, when there is one
  constructor(public status: number, message: string, public serverMessage?: string) {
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
  // a multipart upload; the browser sets the Content-Type with the boundary itself
  formData?: FormData;
  timeoutMs?: number;
  credentials?: RequestCredentials;
  // false: on 401 do not run the global handler; the caller deals with it (a form with unsaved edits)
  handleUnauthorized?: boolean;
};

export async function apiCall<T>(
  path: string,
  { method = "GET", query = {}, body, formData, timeoutMs = 5000, credentials, handleUnauthorized = true }: ApiOptions = {}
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
    body: formData ?? (body !== undefined ? JSON.stringify(body) : undefined),
    signal: AbortSignal.timeout(timeoutMs),
  });
  // /auth/* answers 401 for ordinary reasons (wrong password, not logged in): not an expiry
  if (handleUnauthorized && res.status === 401 && credentials === "include" && !path.startsWith("/auth/"))
    onUnauthorized?.();
  if (!res.ok) {
    const sent = await res.json().then((b) => b?.message, () => undefined);
    throw new ApiError(
      res.status,
      `${method} ${path} failed: ${res.status}`,
      typeof sent === "string" ? sent : undefined
    );
  }
  
  if (res.status === 204 ) return undefined as T;
  return res.json() as Promise<T>;
}
