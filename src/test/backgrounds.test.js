import { describe, expect, it } from 'vitest'
import {
  BACKGROUND_PRESETS,
  backgroundCss,
  backgroundToDataURL,
} from '../lib/backgrounds'
import { isHexColor } from '../lib/utils'

describe('backgrounds', () => {
  it('skips data URLs for custom backgrounds', () => {
    expect(backgroundToDataURL({ type: 'custom' }, { w: 100, h: 100 })).toBeNull()
    expect(backgroundToDataURL(null, { w: 100, h: 100 })).toBeNull()
  })

  it('encodes solid backgrounds as SVG data URLs', () => {
    const url = backgroundToDataURL({ type: 'solid', color: '#292521' }, { w: 200, h: 200 })
    expect(url.startsWith('data:image/svg+xml')).toBe(true)
    expect(decodeURIComponent(url)).toContain('#292521')
    expect(decodeURIComponent(url)).toContain('viewBox="0 0 200 200"')
  })

  it('encodes gradient, pattern and texture backgrounds', () => {
    const gradient = decodeURIComponent(
      backgroundToDataURL({ type: 'gradient', gradient: { from: '#fff', to: '#000', angle: 90 } }, { w: 10, h: 10 }),
    )
    expect(gradient).toContain('linearGradient')

    const pattern = decodeURIComponent(
      backgroundToDataURL(
        { type: 'pattern', pattern: 'dots', color: '#fff', ink: '#333' },
        { w: 10, h: 10 },
      ),
    )
    expect(pattern).toContain('<pattern')

    const texture = decodeURIComponent(
      backgroundToDataURL({ type: 'texture', texture: 'linen', color: '#eee' }, { w: 10, h: 10 }),
    )
    expect(texture).toContain('feTurbulence')
  })

  it('builds CSS values for each background type', () => {
    expect(backgroundCss(null)).toBe('#F7F1E8')
    expect(backgroundCss({ type: 'solid', color: '#123456' })).toBe('#123456')
    expect(backgroundCss({ type: 'gradient', gradient: { from: '#fff', to: '#000', angle: 45 } })).toBe(
      'linear-gradient(45deg, #fff, #000)',
    )
    expect(backgroundCss({ type: 'pattern', pattern: 'dots', color: '#fff', ink: '#000' })).toContain('url(')
  })

  it('generates presets with unique keys and valid colours', () => {
    expect(BACKGROUND_PRESETS.length).toBeGreaterThan(0)
    const keys = BACKGROUND_PRESETS.map((preset) => preset.key)
    expect(new Set(keys).size).toBe(keys.length)
    BACKGROUND_PRESETS.forEach((preset) => {
      if (preset.color) expect(isHexColor(preset.color)).toBe(true)
    })
  })
})
