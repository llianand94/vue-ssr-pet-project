export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function apiCall<T>(
  path: string,
  query: Record<string, string | number | undefined> = {}
): Promise<T> {
  let base = import.meta.env.VITE_API_URL;
  if (!base) throw new Error("VITE_API_URL is not set");
  base = base.replace(/\/$/, "");

  const qs = new URLSearchParams(
    Object.entries(query)
      .filter(([, v]) => v !== undefined && v !== "")
      .map(([k, v]) => [k, String(v)])
  ).toString();
  const url = `${base}${path}${qs ? `?${qs}` : ""}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!res.ok)
    throw new ApiError(res.status, `GET ${path} failed: ${res.status}`);

  return res.json() as T;
}
