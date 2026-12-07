// same rule as the API: "0 986-494 105" and "0986494105" are one number
export const normalizeNumber = (s: string) => s.toUpperCase().replace(/[\s\-/.]/g, "");

// where a typed fragment sits inside a number as printed, e.g. "w712" in "W 712/95" -> [0, 5]
// (the separators inside the match belong to it). null when the number has no such fragment
export function findInNumber(printed: string, query: string): [number, number] | null {
  const nq = normalizeNumber(query);
  if (!nq) return null;

  // normalized text, and for each of its characters the position in the printed number
  let normalized = "";
  const origin: number[] = [];
  for (let i = 0; i < printed.length; i++) {
    for (const ch of normalizeNumber(printed.charAt(i))) {
      normalized += ch;
      origin.push(i);
    }
  }
  const at = normalized.indexOf(nq);
  if (at === -1) return null;
  const first = origin[at];
  const last = origin[at + nq.length - 1];
  return first === undefined || last === undefined ? null : [first, last + 1];
}
