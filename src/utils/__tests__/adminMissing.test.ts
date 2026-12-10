import { describe, expect, it } from 'vitest'
import { MISSING_KINDS, MISSING_LABELS, parseMissing } from '../adminMissing'

describe('parseMissing', () => {
  it('accepts the known kinds', () => {
    for (const kind of MISSING_KINDS) expect(parseMissing(kind)).toBe(kind)
  })

  it('rejects everything else', () => {
    for (const v of ['', 'Price', ' price', 'foo', undefined, null, 1, ['price'], {}]) {
      expect(parseMissing(v)).toBeNull()
    }
  })

  it('has a label for every kind', () => {
    for (const kind of MISSING_KINDS) expect(MISSING_LABELS[kind]).toBeTruthy()
  })
})
