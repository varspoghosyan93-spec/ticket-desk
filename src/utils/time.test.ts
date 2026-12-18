import { describe, expect, it } from 'vitest'
import { formatAge } from './time'

describe('formatAge', () => {
  const now = Date.UTC(2026, 0, 10, 12, 0, 0)

  it('shows minutes, hours and days', () => {
    expect(formatAge(now - 20_000, now)).toBe('just now')
    expect(formatAge(now - 12 * 60_000, now)).toBe('12 min ago')
    expect(formatAge(now - 3 * 3_600_000, now)).toBe('3 h ago')
    expect(formatAge(now - 50 * 3_600_000, now)).toBe('2 d ago')
  })
})
