export const COOKIE = "vehicle";

export function parseVehicleCookie(header: string | undefined) {
  if (!header) return undefined;
  const part = header
    .split(";")
    .map((s) => s.trim())
    .find((s) => s.startsWith(`${COOKIE}=`));
  if (!part) return undefined;
  try {
    const [make, model] = decodeURIComponent(
      part.slice(COOKIE.length + 1),
    ).split("/");
    return make && model ? { make, model } : undefined;
  } catch {
    return undefined; // a broken %-sequence must not crash the request
  }
}

export function writeVehicleCookie(make: string, model: string) {
  // only the value is encoded: the name must stay `vehicle` and the attributes plain text
  const value = encodeURIComponent(`${make}/${model}`);
  document.cookie = `${COOKIE}=${value}; path=/; max-age=31536000; SameSite=Lax`;
}

export function clearVehicleCookie() {
  document.cookie = `${COOKIE}=; path=/; max-age=0`;
}
