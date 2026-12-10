export class ApiError extends Error {
  // `serverMessage`: the text the API sent in its error body, when there is one
  constructor(public status: number, message: string, public serverMessage?: string) {
    super(message);
  }
}

// what to do when the server no longer accepts the session:
// "redirect": go to the login page (nothing is lost on a list page)
// "banner": stay on the page and show a notice, so what was typed or chosen is kept
export type UnauthorizedMode = "redirect" | "banner";

// set once by the app: called when an authenticated (admin) request answers 401
let unauthorizedHandler: ((mode: UnauthorizedMode) => void) | undefined;
export function setUnauthorizedHandler(fn: ((mode: UnauthorizedMode) => void) | undefined) {
  unauthorizedHandler = fn;
}

export type ApiOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  query?: Record<string, string | number | undefined>;
  body?: object;
  // a multipart upload; the browser sets the Content-Type with the boundary itself
  formData?: FormData;
  timeoutMs?: number;
  credentials?: RequestCredentials;
  // see UnauthorizedMode; "banner" is for requests sent from a form with unsaved edits or a chosen file
  onUnauthorized?: UnauthorizedMode;
};

export async function apiCall<T>(
  path: string,
  { method = "GET", query = {}, body, formData, timeoutMs = 5000, credentials, onUnauthorized = "redirect" }: ApiOptions = {}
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
  if (res.status === 401 && credentials === "include" && !path.startsWith("/auth/"))
    unauthorizedHandler?.(onUnauthorized);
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
