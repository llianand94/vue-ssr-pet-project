// a ?from= value may come from anyone: only a path inside this site is a valid "back" target
// ("//evil.com" and "/\evil.com" are read by browsers as another host)
export function safeLocalPath(raw: unknown): string | null {
  return typeof raw === "string" && raw.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/\\")
    ? raw
    : null;
}
