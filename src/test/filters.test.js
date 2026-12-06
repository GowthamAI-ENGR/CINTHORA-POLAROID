import { describe, expect, it } from 'vitest'
import {
  DEFAULT_ADJUST,
  FILTER_PRESETS,
  buildFilters,
  colorMatrixFor,
  filterCssPreview,
  isDefaultAdjust,
  isIdentityMatrix,
  normalizeAdjust,
  presetAdjust,
} from '../lib/filters'

describe('filters', () => {
  it('normalizes partial adjustments to the full default shape', () => {
    const normalized = normalizeAdjust({ contrast: 0.4 })
    expect(normalized.contrast).toBe(0.4)
    expect(normalized.brightness).toBe(0)
    expect(Object.keys(normalized).sort()).toEqual(Object.keys(DEFAULT_ADJUST).sort())
    expect(normalizeAdjust(null)).toEqual(DEFAULT_ADJUST)
  })

  it('resets unknown presets to original', () => {
    expect(presetAdjust('nope')).toEqual(DEFAULT_ADJUST)
    expect(presetAdjust('vintage').sepia).toBeGreaterThan(0)
  })

  it('detects the default adjustment', () => {
    expect(isDefaultAdjust(null)).toBe(true)
    expect(isDefaultAdjust({})).toBe(true)
    expect(isDefaultAdjust({ contrast: 0.5 })).toBe(false)
    expect(isDefaultAdjust({ sepia: 0.2 })).toBe(false)
  })

  it('returns a 20-value identity matrix only for neutral input', () => {
    const neutral = colorMatrixFor({})
    expect(neutral).toHaveLength(20)
    expect(isIdentityMatrix(neutral)).toBe(true)

    const warm = colorMatrixFor({ temperature: 0.5, exposure: 0.2 })
    expect(warm).toHaveLength(20)
    expect(isIdentityMatrix(warm)).toBe(false)
  })

  it('builds no filters for a neutral adjustment', () => {
    expect(buildFilters({})).toHaveLength(0)
  })

  it('builds filters for active adjustments', () => {
    expect(buildFilters({ brightness: 0.5 })).toHaveLength(1)
    expect(buildFilters({ brightness: 0.5, contrast: 0.4, saturation: 0.3, blur: 0.2 })).toHaveLength(4)
    expect(buildFilters({ sepia: 0.5 }).length).toBeGreaterThan(0)
  })

  it('exposes presets with stable ids', () => {
    const ids = FILTER_PRESETS.map((preset) => preset.id)
    expect(ids).toContain('original')
    expect(ids).toContain('vintage')
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('produces CSS preview strings', () => {
    expect(filterCssPreview({})).toBe('none')
    const css = filterCssPreview({ contrast: 0.4, saturation: 0.2, sepia: 0.5 })
    expect(css).toContain('contrast(')
    expect(css).toContain('saturate(')
    expect(css).toContain('sepia(')
  })
})
