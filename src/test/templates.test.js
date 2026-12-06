import { describe, expect, it } from 'vitest'
import {
  TEMPLATES,
  TEMPLATE_CATEGORIES,
  createDocFromTemplate,
  getTemplate,
  templateUsesLayout,
} from '../lib/templates'

describe('templates', () => {
  it('has unique template ids and valid layouts', () => {
    const ids = TEMPLATES.map((template) => template.id)
    expect(new Set(ids).size).toBe(ids.length)
    TEMPLATES.forEach((template) => {
      expect(templateUsesLayout(template).slots.length).toBeGreaterThan(0)
    })
  })

  it('returns templates by id and null otherwise', () => {
    expect(getTemplate('sunlit').name).toBe('Sunlit Memories')
    expect(getTemplate('nope')).toBeNull()
  })

  it('builds category filters starting with All', () => {
    expect(TEMPLATE_CATEGORIES[0]).toBe('All')
    expect(TEMPLATE_CATEGORIES).toContain('Classic')
    expect(TEMPLATE_CATEGORIES).toContain('Vintage')
  })

  it('applies template background, frame and preset to the document', () => {
    const template = getTemplate('vintage-booth')
    const { doc } = createDocFromTemplate(template)
    expect(doc.slots).toHaveLength(4)
    expect(doc.background.type).toBe('texture')
    expect(doc.background.texture).toBe('paper')
    doc.slots.forEach((slot) => {
      expect(slot.frame.color).toBe(template.frame.color)
      expect(slot.frame.radius).toBe(template.frame.radius)
      expect(slot.photo.preset).toBe('vintage')
      expect(slot.photo.adjust.sepia).toBeGreaterThan(0)
    })
  })

  it('keeps the original preset neutral', () => {
    const { doc } = createDocFromTemplate(getTemplate('polaroid-classic'))
    expect(doc.slots.every((slot) => slot.photo.preset === 'original')).toBe(true)
  })
})
