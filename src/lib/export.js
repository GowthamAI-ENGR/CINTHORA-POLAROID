import { jsPDF } from 'jspdf'
import JSZip from 'jszip'
import { clamp, downloadBlob, safeFilename } from './utils'

export const PAPERS = {
  a4: { id: 'a4', label: 'A4 (210 × 297 mm)', w: 210, h: 297 },
  '4x6': { id: '4x6', label: '4 × 6 inch', w: 101.6, h: 152.4 },
  '5x7': { id: '5x7', label: '5 × 7 inch', w: 127, h: 177.8 },
}

export const PAPER_OPTIONS = Object.values(PAPERS)
export const DPI_OPTIONS = [150, 300]
export const MAX_EXPORT_PIXELS = 42_000_000

export function safeMultiplier(canvas, multiplier) {
  const w = canvas?.getWidth?.() || canvas?.width || 800
  const h = canvas?.getHeight?.() || canvas?.height || 800
  const requested = Math.max(0.1, Number(multiplier) || 1)
  const area = w * h
  const maxByArea = Math.sqrt(MAX_EXPORT_PIXELS / Math.max(1, area))
  return clamp(Math.min(requested, maxByArea), 0.1, 8)
}

function withCleanCanvas(canvas, fn) {
  const active = canvas.getActiveObject?.()
  if (active) canvas.discardActiveObject?.()
  canvas.requestRenderAll?.()
  try {
    return fn()
  } finally {
    if (active) {
      canvas.setActiveObject?.(active)
      canvas.requestRenderAll?.()
    }
  }
}

export function exportDataURL(canvas, options = {}) {
  const { format = 'png', multiplier = 2, quality = 0.95 } = options
  const m = safeMultiplier(canvas, multiplier)
  const fabricFormat = format === 'jpg' || format === 'jpeg' ? 'jpeg' : 'png'
  const dataURL = withCleanCanvas(canvas, () =>
    canvas.toDataURL({
      format: fabricFormat,
      multiplier: m,
      quality: fabricFormat === 'jpeg' ? quality : undefined,
      enableRetinaScaling: false,
    }),
  )
  return {
    dataURL,
    format: fabricFormat === 'jpeg' ? 'jpg' : 'png',
    multiplier: m,
    width: Math.round(canvas.getWidth() * m),
    height: Math.round(canvas.getHeight() * m),
  }
}

export function downloadImage(canvas, { format = 'png', multiplier = 2, quality = 0.95, name = 'cinthora' } = {}) {
  const result = exportDataURL(canvas, { format, multiplier, quality })
  const ext = result.format === 'jpg' ? 'jpg' : 'png'
  const link = document.createElement('a')
  link.href = result.dataURL
  link.download = `${safeFilename(name)}.${ext}`
  document.body.appendChild(link)
  link.click()
  link.remove()
  return result
}

function resolvePage(paperId, orientation) {
  const paper = PAPERS[paperId] || PAPERS.a4
  const landscape = orientation === 'landscape'
  return {
    paper,
    pageW: landscape ? paper.h : paper.w,
    pageH: landscape ? paper.w : paper.h,
    orientation: landscape ? 'landscape' : 'portrait',
  }
}

export function computePrintLayout({ board, paperId = 'a4', orientation = 'portrait', margin = 8, dpi = 300 }) {
  const { paper, pageW, pageH } = resolvePage(paperId, orientation)
  const availW = Math.max(10, pageW - margin * 2)
  const availH = Math.max(10, pageH - margin * 2)
  const boardAspect = board.w / board.h
  let drawW = availW
  let drawH = drawW / boardAspect
  if (drawH > availH) {
    drawH = availH
    drawW = drawH * boardAspect
  }
  const targetPxW = (drawW / 25.4) * dpi
  const multiplier = targetPxW / board.w
  return {
    paper,
    pageW,
    pageH,
    availW,
    availH,
    drawW,
    drawH,
    x: (pageW - drawW) / 2,
    y: (pageH - drawH) / 2,
    multiplier,
    dpi,
    orientation,
    margin,
  }
}

export function buildPDF(canvas, options = {}) {
  const board = { w: canvas.getWidth(), h: canvas.getHeight() }
  const {
    paperId = 'a4',
    orientation = 'portrait',
    margin = 8,
    dpi = 300,
    name = 'cinthora',
    format = 'png',
  } = options
  const layout = computePrintLayout({ board, paperId, orientation, margin, dpi })
  const { pageW, pageH, paper } = layout
  const pdf = new jsPDF({
    orientation: layout.orientation,
    unit: 'mm',
    format: paperId === 'a4' ? 'a4' : [paper.w, paper.h],
  })
  const actualW = pdf.internal.pageSize.getWidth()
  const actualH = pdf.internal.pageSize.getHeight()
  const scaleX = actualW / pageW
  const scaleY = actualH / pageH
  const drawW = layout.drawW * scaleX
  const drawH = layout.drawH * scaleY
  const x = (actualW - drawW) / 2
  const y = (actualH - drawH) / 2

  const desiredMultiplier = ((drawW / 25.4) * dpi) / board.w
  const { dataURL } = exportDataURL(canvas, {
    format,
    multiplier: desiredMultiplier,
    quality: 0.95,
  })
  const imageType = format === 'jpg' || format === 'jpeg' ? 'JPEG' : 'PNG'
  pdf.addImage(dataURL, imageType, x, y, drawW, drawH, undefined, 'FAST')
  const blob = pdf.output('blob')
  return {
    blob,
    layout: { ...layout, actualW, actualH, drawW, drawH, x, y },
    pdf,
    filename: `${safeFilename(name)}-${paperId}-${layout.orientation}.pdf`,
  }
}

export function downloadPDF(canvas, options = {}) {
  const { blob, filename } = buildPDF(canvas, options)
  downloadBlob(blob, filename)
  return { blob, filename }
}

export async function buildZIP(canvas, options = {}) {
  const {
    name = 'cinthora',
    doc = null,
    assets = {},
    multiplier = 2,
    quality = 0.95,
    paperId = '4x6',
    orientation = 'portrait',
    dpi = 300,
    includePdf = true,
  } = options
  const base = safeFilename(name)
  const zip = new JSZip()
  const folder = zip.folder(base)

  const png = exportDataURL(canvas, { format: 'png', multiplier })
  const jpg = exportDataURL(canvas, { format: 'jpg', multiplier, quality })
  folder.file(`${base}.png`, png.dataURL.split(',')[1], { base64: true })
  folder.file(`${base}.jpg`, jpg.dataURL.split(',')[1], { base64: true })

  if (includePdf) {
    const pdf = buildPDF(canvas, {
      paperId,
      orientation,
      dpi,
      name,
    })
    folder.file(`${base}.pdf`, pdf.blob)
  }

  const projectJson = JSON.stringify(
    {
      app: 'CINTHORA',
      version: 1,
      name,
      exportedAt: new Date().toISOString(),
      export: {
        width: png.width,
        height: png.height,
        multiplier,
      },
      doc,
      assets,
    },
    null,
    2,
  )
  folder.file('project.json', projectJson)

  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' })
  return { blob, filename: `${base}.zip` }
}

export async function downloadZIP(canvas, options = {}) {
  const { blob, filename } = await buildZIP(canvas, options)
  downloadBlob(blob, filename)
  return { blob, filename }
}

export function readFileAsDataURLForExport(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Could not read file'))
    reader.readAsDataURL(file)
  })
}
