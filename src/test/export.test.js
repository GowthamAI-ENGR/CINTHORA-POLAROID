import { describe, expect, it } from 'vitest'
import {
  MAX_EXPORT_PIXELS,
  PAPERS,
  computePrintLayout,
  safeMultiplier,
} from '../lib/export'

const makeCanvas = (w, h) => ({ getWidth: () => w, getHeight: () => h })

describe('export sizing', () => {
  it('clamps multipliers to a safe area', () => {
    expect(safeMultiplier(makeCanvas(100, 100), 2)).toBe(2)
    expect(safeMultiplier(makeCanvas(100, 100), 0)).toBe(1)
    expect(safeMultiplier(makeCanvas(100, 100), 100)).toBe(8)
  })

  it('caps multiplier so exported pixels stay under the limit', () => {
    const canvas = makeCanvas(4000, 4000)
    const multiplier = safeMultiplier(canvas, 8)
    expect(multiplier).toBeLessThan(8)
    expect((4000 * multiplier) ** 2).toBeLessThanOrEqual(MAX_EXPORT_PIXELS + 1)
  })

  it('fits a portrait board on A4', () => {
    const layout = computePrintLayout({
      board: { w: 800, h: 1000 },
      paperId: 'a4',
      orientation: 'portrait',
      margin: 8,
      dpi: 300,
    })
    expect(layout.paper.id).toBe('a4')
    expect(layout.pageW).toBe(210)
    expect(layout.pageH).toBe(297)
    expect(layout.availW).toBe(194)
    expect(layout.availH).toBe(281)
    expect(layout.drawW).toBeCloseTo(194, 5)
    expect(layout.drawH).toBeCloseTo(242.5, 5)
    expect(layout.x).toBeCloseTo(8, 5)
    expect(layout.y).toBeCloseTo(27.25, 5)
    expect(layout.multiplier).toBeCloseTo(2.864, 2)
  })

  it('swaps page dimensions in landscape', () => {
    const layout = computePrintLayout({
      board: { w: 1000, h: 800 },
      paperId: '4x6',
      orientation: 'landscape',
      margin: 6,
      dpi: 150,
    })
    expect(layout.pageW).toBe(PAPERS['4x6'].h)
    expect(layout.pageH).toBe(PAPERS['4x6'].w)
    expect(layout.orientation).toBe('landscape')
    expect(layout.drawW).toBeLessThanOrEqual(layout.availW + 1e-6)
    expect(layout.drawH).toBeLessThanOrEqual(layout.availH + 1e-6)
  })

  it('falls back to A4 for unknown paper ids', () => {
    const layout = computePrintLayout({ board: { w: 500, h: 500 }, paperId: 'unknown' })
    expect(layout.paper.id).toBe('a4')
  })
})
