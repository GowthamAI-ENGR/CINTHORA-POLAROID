import { describe, expect, it } from 'vitest'
import {
  LAYOUTS,
  createDoc,
  createSlotState,
  getLayout,
  layoutCategoryGroups,
  makeCustomGrid,
  slotPhotoWindow,
} from '../lib/layouts'

describe('layouts', () => {
  it('exposes unique layout ids', () => {
    const ids = LAYOUTS.map((layout) => layout.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids).toContain('single')
    expect(ids).toContain('strip-4')
    expect(ids).toContain('grid-2x2')
  })

  it('builds the expected slot count for each layout', () => {
    const strip4 = getLayout('strip-4')
    expect(strip4.slots).toHaveLength(4)
    expect(strip4.slots[0].w).toBeGreaterThan(0)
    expect(strip4.slots[1].y).toBeGreaterThan(strip4.slots[0].y)

    const grid = getLayout('grid-3x3')
    expect(grid.slots).toHaveLength(9)
  })

  it('falls back to the first layout for unknown ids', () => {
    expect(getLayout('does-not-exist').id).toBe(LAYOUTS[0].id)
  })

  it('clamps custom grids to 1-4 rows and columns', () => {
    const grid = makeCustomGrid(10, -5)
    expect(grid.id).toBe('custom')
    expect(grid.custom).toEqual({ rows: 4, cols: 1 })
    expect(grid.slots).toHaveLength(4)
    expect(makeCustomGrid(0, 0).custom).toEqual({ rows: 2, cols: 2 })
  })

  it('creates a document with slot states', () => {
    const doc = createDoc('custom', { rows: 2, cols: 3 })
    expect(doc.version).toBe(1)
    expect(doc.layoutId).toBe('custom')
    expect(doc.layoutOptions).toEqual({ rows: 2, cols: 3 })
    expect(doc.slots).toHaveLength(6)
    expect(doc.freeform).toEqual([])
    expect(doc.background.type).toBe('solid')
    doc.slots.forEach((slot) => {
      expect(slot.assetId).toBeNull()
      expect(slot.photo.zoom).toBe(1)
      expect(slot.transform.scaleX).toBe(1)
      expect(slot.geometry.w).toBeGreaterThan(0)
    })
  })

  it('computes the photo window inside a frame', () => {
    const window = slotPhotoWindow({ w: 200, h: 260 }, { pad: 20, cap: 60 })
    expect(window).toEqual({ x: 20, y: 20, w: 160, h: 160 })
  })

  it('groups layouts by category', () => {
    const groups = layoutCategoryGroups()
    expect(groups.length).toBeGreaterThan(0)
    const titles = groups.map((group) => group.title)
    expect(titles).toContain('Polaroid Strips')
    groups.forEach((group) => expect(group.items.length).toBeGreaterThan(0))
  })

  it('derives transform centre from geometry', () => {
    const slot = createSlotState({ x: 10, y: 20, w: 100, h: 200 }, { frameColor: '#fff', pad: 8, cap: 40, radius: 4 })
    expect(slot.transform.cx).toBe(60)
    expect(slot.transform.cy).toBe(120)
  })
})
