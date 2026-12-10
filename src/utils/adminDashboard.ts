// bar width in percent, relative to the largest count; a non-zero count never vanishes
export function barPercent(count: number, max: number): number {
  if (!Number.isFinite(count) || !Number.isFinite(max) || count <= 0 || max <= 0) return 0
  return Math.min(100, Math.max(2, Math.round((count / max) * 100)))
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['day', 86_400_000],
  ['hour', 3_600_000],
  ['minute', 60_000],
]

// "3 hours ago" within a week, a short date after that; '' for an invalid date
export function relativeDate(iso: string, now: number = Date.now(), locale = 'en'): string {
  const t = Date.parse(iso)
  if (Number.isNaN(t)) return ''
  const diff = t - now
  const abs = Math.abs(diff)
  if (abs >= 7 * 86_400_000) {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(t)
  }
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  for (const [unit, ms] of UNITS) {
    if (abs >= ms) return rtf.format(Math.trunc(diff / ms), unit)
  }
  return rtf.format(0, 'minute')
}
