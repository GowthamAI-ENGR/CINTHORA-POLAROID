import { FILTER_PRESETS } from './filters'
import { BACKGROUND_PRESETS } from './backgrounds'
import { STICKERS } from './stickers'

export function pick(list) {
  return list[Math.floor(Math.random() * list.length)]
}

export function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

const FRAME_COLORS = [
  '#FFFDF9',
  '#F7F1E8',
  '#EBCFD0',
  '#E7DACA',
  '#F3DDDE',
  '#292521',
  '#795C4B',
]

const LAYOUT_CHOICES = ['single', 'strip-2', 'strip-3', 'strip-4', 'strip-5', 'grid-2x2', 'collage-9']

export function randomAesthetic() {
  const backgroundPreset = pick(BACKGROUND_PRESETS)
  const background = (() => {
    if (backgroundPreset.type === 'gradient') {
      return { type: 'gradient', gradient: { ...backgroundPreset.gradient } }
    }
    if (backgroundPreset.type === 'pattern') {
      return {
        type: 'pattern',
        pattern: backgroundPreset.pattern,
        color: backgroundPreset.color,
        ink: pick(['#D8B7B9', '#C9B7A6', '#A8BFB0', '#795C4B']),
      }
    }
    if (backgroundPreset.type === 'texture') {
      return { type: 'texture', texture: backgroundPreset.texture, color: backgroundPreset.color }
    }
    return { type: 'solid', color: backgroundPreset.color }
  })()

  return {
    layoutId: pick(LAYOUT_CHOICES),
    background,
    frameColor: pick(FRAME_COLORS),
    radius: pick([4, 6, 8, 10, 14]),
    preset: pick(FILTER_PRESETS).id,
    stickerId: pick(STICKERS).id,
  }
}

export function randomStamp() {
  const now = new Date()
  return now.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}
