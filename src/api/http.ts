export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export type ApiOptions = {
  method?: "GET" | "POST";
  query?: Record<string, string | number | undefined>;
  body?: Record<string, unknown>;
  credentials?: RequestCredentials; 
};

export async function apiCall<T>(
  path: string,
  { method = "GET", query = {}, body, credentials }: ApiOptions = {}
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
  if (!res.ok)
    throw new ApiError(res.status, `${method} ${path} failed: ${res.status}`);

  return res.json() as Promise<T>;
}
