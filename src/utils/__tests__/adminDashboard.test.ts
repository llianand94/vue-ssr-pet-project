import { describe, expect, it } from 'vitest'
import { barPercent, relativeDate } from '../adminDashboard'

describe('barPercent', () => {
  it('scales to the max', () => {
    expect(barPercent(50, 100)).toBe(50)
    expect(barPercent(100, 100)).toBe(100)
  })
  it('keeps small non-zero counts visible', () => {
    expect(barPercent(1, 1000)).toBe(2)
  })
  it('handles zero and bad input', () => {
    expect(barPercent(0, 10)).toBe(0)
    expect(barPercent(5, 0)).toBe(0)
    expect(barPercent(NaN, 10)).toBe(0)
  })
})

describe('relativeDate', () => {
  const now = Date.parse('2026-12-10T12:00:00Z')
  it('is relative within a week', () => {
    expect(relativeDate('2026-12-10T09:00:00Z', now)).toBe('3 hours ago')
    expect(relativeDate('2026-12-09T12:00:00Z', now)).toBe('yesterday')
  })
  it('is a short date after a week', () => {
    expect(relativeDate('2026-11-01T12:00:00Z', now, 'en')).toContain('2026')
  })
  it('returns empty for an invalid date', () => {
    expect(relativeDate('nope', now)).toBe('')
  })
})
