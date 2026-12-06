export const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
export const ACCEPT_STRING = 'image/jpeg,image/jpg,image/png,image/webp'
export const MAX_FILE_BYTES = 30 * 1024 * 1024
export const MAX_EDGE = 3000

export function isAcceptedFile(file) {
  if (!file) return false
  const type = (file.type || '').toLowerCase()
  if (ACCEPTED_TYPES.includes(type)) return true
  const name = (file.name || '').toLowerCase()
  return /\.(jpe?g|png|webp)$/.test(name)
}

export function polishFiles(fileList) {
  if (!fileList) return []
  return Array.from(fileList).filter((file) => isAcceptedFile(file))
}

export function validateFile(file) {
  if (!file) return 'No file selected.'
  if (!isAcceptedFile(file)) {
    return 'Unsupported format. Please use JPG, PNG or WebP.'
  }
  if (file.size > MAX_FILE_BYTES) {
    return 'That image is too large (max 30 MB). Try a smaller file.'
  }
  return null
}

export function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Could not read that file.'))
    reader.readAsDataURL(file)
  })
}

export function loadHTMLImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Could not load image.'))
    img.src = src
  })
}

export async function processImageFile(file) {
  const error = validateFile(file)
  if (error) throw new Error(error)
  const dataURL = await readFileAsDataURL(file)
  const img = await loadHTMLImage(dataURL)
  const w = img.naturalWidth || img.width
  const h = img.naturalHeight || img.height
  if (Math.max(w, h) <= MAX_EDGE) {
    return { dataURL, width: w, height: h, name: file.name || 'photo' }
  }
  const ratio = MAX_EDGE / Math.max(w, h)
  const targetW = Math.round(w * ratio)
  const targetH = Math.round(h * ratio)
  const canvas = document.createElement('canvas')
  canvas.width = targetW
  canvas.height = targetH
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, 0, 0, targetW, targetH)
  const type = (file.type || '').toLowerCase()
  const outputType = type === 'image/png' ? 'image/png' : 'image/jpeg'
  const quality = outputType === 'image/jpeg' ? 0.92 : undefined
  const scaled = canvas.toDataURL(outputType, quality)
  return { dataURL: scaled, width: targetW, height: targetH, name: file.name || 'photo' }
}

export function canvasToDataURL(canvas, type = 'image/png', quality = 0.92) {
  return canvas.toDataURL(type, quality)
}

export function cropImageDataURL(img, sx, sy, sw, sh) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(sw))
  canvas.height = Math.max(1, Math.round(sh))
  const ctx = canvas.getContext('2d')
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/png')
}

export function rotateImageDataURL(img, degrees) {
  const rad = ((degrees % 360) * Math.PI) / 180
  const w = img.naturalWidth || img.width
  const h = img.naturalHeight || img.height
  const swap = Math.abs(degrees % 180) === 90
  const outW = swap ? h : w
  const outH = swap ? w : h
  const canvas = document.createElement('canvas')
  canvas.width = outW
  canvas.height = outH
  const ctx = canvas.getContext('2d')
  ctx.translate(outW / 2, outH / 2)
  ctx.rotate(rad)
  ctx.drawImage(img, -w / 2, -h / 2)
  return canvas.toDataURL('image/png')
}

export function makeThumbnail(sourceCanvas, maxWidth = 480) {
  const ratio = Math.min(1, maxWidth / sourceCanvas.getWidth())
  return sourceCanvas.toDataURL({
    format: 'jpeg',
    quality: 0.8,
    multiplier: Math.max(0.2, ratio),
  })
}
