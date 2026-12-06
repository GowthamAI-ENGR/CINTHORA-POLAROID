import { createDoc, getLayout } from './layouts'
import { presetAdjust } from './filters'

export const TEMPLATES = [
  {
    id: 'sunlit',
    name: 'Sunlit Memories',
    category: 'Classic',
    description: 'Warm golden tones with a single statement Polaroid.',
    layoutId: 'single',
    background: { type: 'gradient', gradient: { from: '#F7F1E8', to: '#F3DDDE', angle: 135 } },
    frame: { color: '#FFFDF9', radius: 12 },
    preset: 'warm',
    accent: '#EBCFD0',
  },
  {
    id: 'vintage-booth',
    name: 'Vintage Booth',
    category: 'Vintage',
    description: 'A classic four-shot photo booth strip with soft grain.',
    layoutId: 'strip-4',
    background: { type: 'texture', texture: 'paper', color: '#F7F1E8' },
    frame: { color: '#FFFDF9', radius: 4 },
    preset: 'vintage',
    accent: '#E7DACA',
  },
  {
    id: 'retro-roadtrip',
    name: 'Retro Road Trip',
    category: 'Vintage',
    description: 'Horizontal film strip with cocoa and cream tones.',
    layoutId: 'horizontal-3',
    background: { type: 'gradient', gradient: { from: '#E7DACA', to: '#C9B7A6', angle: 120 } },
    frame: { color: '#FFFDF9', radius: 6 },
    preset: 'retro',
    accent: '#795C4B',
  },
  {
    id: 'pink-diary',
    name: 'Pink Diary',
    category: 'Cute',
    description: 'Five dreamy frames wrapped in rosy dots.',
    layoutId: 'strip-5',
    background: { type: 'pattern', pattern: 'dots', color: '#FFFDF9', ink: '#EBCFD0' },
    frame: { color: '#F3DDDE', radius: 8 },
    preset: 'pink',
    accent: '#EBCFD0',
  },
  {
    id: 'midnight-film',
    name: 'Midnight Film',
    category: 'Modern',
    description: 'Moody cinema tones on a deep charcoal strip.',
    layoutId: 'strip-3',
    background: { type: 'solid', color: '#292521' },
    frame: { color: '#292521', radius: 4 },
    preset: 'cinema',
    accent: '#795C4B',
  },
  {
    id: 'soft-garden',
    name: 'Soft Garden',
    category: 'Cute',
    description: 'A gentle two-by-two grid in sage and cream.',
    layoutId: 'grid-2x2',
    background: { type: 'gradient', gradient: { from: '#FFFDF9', to: '#D9E2D5', angle: 160 } },
    frame: { color: '#FFFDF9', radius: 10 },
    preset: 'dreamy',
    accent: '#D9E2D5',
  },
  {
    id: 'scrapbook-sunday',
    name: 'Scrapbook Sunday',
    category: 'Scrapbook',
    description: 'One relaxed frame on kraft paper with room to decorate.',
    layoutId: 'freestyle',
    background: { type: 'texture', texture: 'kraft', color: '#E7DACA' },
    frame: { color: '#FFFDF9', radius: 14 },
    preset: 'fade',
    accent: '#E7DACA',
  },
  {
    id: 'polaroid-classic',
    name: 'Polaroid Classic',
    category: 'Classic',
    description: 'The timeless two-shot strip on warm beige.',
    layoutId: 'strip-2',
    background: { type: 'solid', color: '#E7DACA' },
    frame: { color: '#FFFDF9', radius: 6 },
    preset: 'original',
    accent: '#E7DACA',
  },
  {
    id: 'golden-hour',
    name: 'Golden Hour',
    category: 'Classic',
    description: 'Six frames of warm film glow on a sunrise gradient.',
    layoutId: 'strip-6',
    background: { type: 'gradient', gradient: { from: '#F7F1E8', to: '#C9B7A6', angle: 90 } },
    frame: { color: '#FFFDF9', radius: 6 },
    preset: 'film',
    accent: '#C9B7A6',
  },
  {
    id: 'cutie-collage',
    name: 'Cutie Collage',
    category: 'Scrapbook',
    description: 'A nine-photo collage with a soft rosy wash.',
    layoutId: 'collage-9',
    background: { type: 'solid', color: '#FFFDF9' },
    frame: { color: '#FFFDF9', radius: 4 },
    preset: 'pink',
    accent: '#EBCFD0',
  },
]

export const TEMPLATE_CATEGORIES = ['All', ...Array.from(new Set(TEMPLATES.map((t) => t.category)))]

export function getTemplate(id) {
  return TEMPLATES.find((t) => t.id === id) || null
}

function mergeBackground(base, patch) {
  if (!patch) return base
  return {
    ...base,
    ...patch,
    gradient: { ...base.gradient, ...(patch.gradient || {}) },
  }
}

export function createDocFromTemplate(template) {
  const layout = getLayout(template.layoutId)
  const doc = createDoc(layout.id)
  doc.background = mergeBackground(doc.background, template.background)
  const adjust = presetAdjust(template.preset)
  doc.slots = doc.slots.map((slot) => ({
    ...slot,
    frame: {
      ...slot.frame,
      color: template.frame?.color || slot.frame.color,
      radius: template.frame?.radius ?? slot.frame.radius,
    },
    photo: {
      ...slot.photo,
      preset: template.preset || 'original',
      adjust,
    },
  }))
  return { doc, template }
}

export function templateUsesLayout(template) {
  return getLayout(template.layoutId)
}
