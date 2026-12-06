import { filters } from 'fabric'
import { clamp } from './utils'

export const DEFAULT_ADJUST = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  exposure: 0,
  temperature: 0,
  tint: 0,
  blur: 0,
  grain: 0,
  vignette: 0,
  sharpness: 0,
  sepia: 0,
}

export const ADJUST_CONTROLS = [
  { key: 'brightness', label: 'Brightness', min: -1, max: 1, step: 0.01 },
  { key: 'contrast', label: 'Contrast', min: -1, max: 1, step: 0.01 },
  { key: 'saturation', label: 'Saturation', min: -1, max: 1, step: 0.01 },
  { key: 'exposure', label: 'Exposure', min: -1, max: 1, step: 0.01 },
  { key: 'temperature', label: 'Temperature', min: -1, max: 1, step: 0.01 },
  { key: 'tint', label: 'Tint', min: -1, max: 1, step: 0.01 },
  { key: 'blur', label: 'Blur', min: 0, max: 1, step: 0.01 },
  { key: 'grain', label: 'Grain', min: 0, max: 1, step: 0.01 },
  { key: 'vignette', label: 'Vignette', min: 0, max: 1, step: 0.01 },
  { key: 'sharpness', label: 'Sharpness', min: 0, max: 1, step: 0.01 },
]

export const FILTER_PRESETS = [
  { id: 'original', name: 'Original', adjust: {} },
  { id: 'vintage', name: 'Vintage', adjust: { sepia: 0.45, contrast: 0.08, saturation: -0.15, vignette: 0.35, grain: 0.12 } },
  { id: 'retro', name: 'Retro', adjust: { temperature: 0.35, saturation: 0.12, contrast: 0.06, grain: 0.16, vignette: 0.2 } },
  { id: 'sepia', name: 'Sepia', adjust: { sepia: 0.85, contrast: 0.06 } },
  { id: 'bw', name: 'Black & White', adjust: { saturation: -1, contrast: 0.14 } },
  { id: 'film', name: 'Film', adjust: { contrast: 0.18, saturation: -0.08, grain: 0.2, vignette: 0.25, temperature: 0.08 } },
  { id: 'warm', name: 'Warm', adjust: { temperature: 0.42, saturation: 0.08, brightness: 0.03 } },
  { id: 'cool', name: 'Cool', adjust: { temperature: -0.42, saturation: 0.05 } },
  { id: 'dreamy', name: 'Dreamy', adjust: { brightness: 0.08, contrast: -0.1, saturation: 0.06, blur: 0.1, vignette: 0.1 } },
  { id: 'fade', name: 'Fade', adjust: { contrast: -0.2, brightness: 0.07, saturation: -0.12 } },
  { id: 'cinema', name: 'Cinema', adjust: { contrast: 0.24, saturation: -0.12, vignette: 0.42, temperature: 0.05 } },
  { id: 'pink', name: 'Pink Aesthetic', adjust: { temperature: 0.25, tint: 0.32, brightness: 0.06, saturation: 0.1 } },
]

export function presetAdjust(id) {
  const preset = FILTER_PRESETS.find((p) => p.id === id) || FILTER_PRESETS[0]
  return { ...DEFAULT_ADJUST, ...preset.adjust }
}

export function normalizeAdjust(adjust) {
  return { ...DEFAULT_ADJUST, ...(adjust || {}) }
}

export function isDefaultAdjust(adjust) {
  const a = normalizeAdjust(adjust)
  return Object.entries(a).every(([key, value]) => {
    if (key === 'sepia') return true
    return Math.abs(value) < 0.0001
  }) && Math.abs(a.sepia || 0) < 0.0001
}

const IDENTITY = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0]

function multiplyMatrices(a, b) {
  const out = new Array(20).fill(0)
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      let sum = 0
      for (let k = 0; k < 4; k += 1) {
        sum += a[row * 5 + k] * b[k * 5 + col]
      }
      if (col === 4) sum += a[row * 5 + 4]
      out[row * 5 + col] = sum
    }
  }
  return out
}

function lerpMatrix(a, b, t) {
  return a.map((v, i) => v + (b[i] - v) * t)
}

const SEPIA_MATRIX = [
  0.393, 0.769, 0.189, 0, 0,
  0.349, 0.686, 0.168, 0, 0,
  0.272, 0.534, 0.131, 0, 0,
  0, 0, 0, 1, 0,
]

export function colorMatrixFor(adjust) {
  const a = normalizeAdjust(adjust)
  let m = [...IDENTITY]

  if (a.exposure) {
    const scale = clamp(1 + a.exposure * 0.7, 0.1, 3)
    const exposureMatrix = [scale, 0, 0, 0, 0, 0, scale, 0, 0, 0, 0, 0, scale, 0, 0, 0, 0, 0, 1, 0]
    m = multiplyMatrices(exposureMatrix, m)
  }

  if (a.temperature || a.tint) {
    const warm = 1 + clamp(a.temperature, -1, 1) * 0.28
    const cool = 1 - clamp(a.temperature, -1, 1) * 0.28
    const magenta = 1 + clamp(a.tint, -1, 1) * 0.14
    const green = 1 - clamp(a.tint, -1, 1) * 0.2
    const tempMatrix = [
      warm * magenta, 0, 0, 0, 0,
      0, green, 0, 0, 0,
      0, 0, cool * magenta, 0, 0,
      0, 0, 0, 1, 0,
    ]
    m = multiplyMatrices(tempMatrix, m)
  }

  if (a.sepia) {
    m = lerpMatrix(m, multiplyMatrices(SEPIA_MATRIX, m), clamp(a.sepia, 0, 1) * 0.9)
  }

  return m
}

export function isIdentityMatrix(m) {
  return m.every((v, i) => Math.abs(v - IDENTITY[i]) < 0.0001)
}

function sharpenKernel(amount) {
  const a = clamp(amount, 0, 1) * 0.9
  return [0, -a, 0, -a, 1 + 4 * a, -a, 0, -a, 0]
}

export function buildFilters(adjust) {
  const a = normalizeAdjust(adjust)
  const result = []

  const matrix = colorMatrixFor(a)
  if (!isIdentityMatrix(matrix)) {
    result.push(new filters.ColorMatrix({ matrix, colorsOnly: true }))
  }
  if (Math.abs(a.brightness) > 0.001) {
    result.push(new filters.Brightness({ brightness: clamp(a.brightness, -1, 1) }))
  }
  if (Math.abs(a.contrast) > 0.001) {
    result.push(new filters.Contrast({ contrast: clamp(a.contrast, -1, 1) }))
  }
  if (Math.abs(a.saturation) > 0.001) {
    result.push(new filters.Saturation({ saturation: clamp(a.saturation, -1, 1) }))
  }
  if (a.blur > 0.001) {
    result.push(new filters.Blur({ blur: clamp(a.blur, 0, 1) * 0.35 }))
  }
  if (a.grain > 0.001) {
    result.push(new filters.Noise({ noise: Math.round(clamp(a.grain, 0, 1) * 180) }))
  }
  if (a.sharpness > 0.001) {
    result.push(new filters.Convolute({ matrix: sharpenKernel(a.sharpness), opaque: false }))
  }

  return result
}

let vignetteURL = null

export function getVignetteImageEl() {
  if (typeof document === 'undefined') return null
  if (!vignetteURL) {
    const size = 256
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.18, size / 2, size / 2, size * 0.72)
    grad.addColorStop(0, 'rgba(0,0,0,0)')
    grad.addColorStop(0.62, 'rgba(0,0,0,0.05)')
    grad.addColorStop(1, 'rgba(0,0,0,1)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, size, size)
    vignetteURL = canvas.toDataURL('image/png')
  }
  const img = new Image()
  img.src = vignetteURL
  return img
}

export function filterCssPreview(adjust) {
  const a = normalizeAdjust(adjust)
  const parts = []
  const brightness = clamp(1 + a.brightness + a.exposure * 0.5, 0.2, 2)
  const contrast = clamp(1 + a.contrast, 0.2, 2)
  const saturate = clamp(1 + a.saturation, 0, 2)
  if (Math.abs(brightness - 1) > 0.01) parts.push(`brightness(${brightness})`)
  if (Math.abs(contrast - 1) > 0.01) parts.push(`contrast(${contrast})`)
  if (Math.abs(saturate - 1) > 0.01) parts.push(`saturate(${saturate})`)
  if (a.sepia > 0.02) parts.push(`sepia(${clamp(a.sepia, 0, 1)})`)
  if (a.blur > 0.02) parts.push(`blur(${clamp(a.blur * 3, 0, 4)}px)`)
  if (a.temperature > 0.05) parts.push(`hue-rotate(${a.temperature * -8}deg)`)
  if (a.temperature < -0.05) parts.push(`hue-rotate(${a.temperature * -8}deg)`)
  return parts.length ? parts.join(' ') : 'none'
}
