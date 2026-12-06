import {
  Canvas,
  FabricImage,
  Group,
  Rect,
  Textbox,
  Shadow,
  PencilBrush,
  util,
} from 'fabric'
import { loadHTMLImage } from './image'
import { buildFilters, getVignetteImageEl, normalizeAdjust } from './filters'
import { backgroundToDataURL } from './backgrounds'
import { stickerDataURL } from './stickers'
import { uid, clamp } from './utils'

export const SERIALIZE_PROPS = [
  'customType',
  'slotId',
  'slotData',
  'assetId',
  'stickerId',
  'stickerColor',
  'stickerAccent',
  'textRole',
  'backgroundData',
]

export function isSlotGroup(obj) {
  return obj?.customType === 'slot'
}

export function isBackground(obj) {
  return obj?.customType === 'background'
}

export function findSlotGroup(canvas, slotId) {
  return canvas.getObjects().find((o) => o.customType === 'slot' && o.slotId === slotId) || null
}

export function getBackgroundObject(canvas) {
  return canvas.getObjects().find((o) => o.customType === 'background') || null
}

export function getSlotImage(group) {
  return group?.getObjects?.().find((o) => o.part === 'photo') || null
}

export function getSlotVignette(group) {
  return group?.getObjects?.().find((o) => o.part === 'vignette') || null
}

export function computeCrop(asset, winW, winH, photo = {}) {
  const el = asset?.el
  const nw = asset?.width || el?.naturalWidth || el?.width || 1
  const nh = asset?.height || el?.naturalHeight || el?.height || 1
  const aspect = winW / winH
  let cropW
  let cropH
  if (nw / nh > aspect) {
    cropH = nh
    cropW = nh * aspect
  } else {
    cropW = nw
    cropH = nw / aspect
  }
  const zoom = clamp(Number(photo.zoom) || 1, 1, 4)
  cropW /= zoom
  cropH /= zoom
  const panX = clamp(photo.panX ?? 0.5, 0, 1)
  const panY = clamp(photo.panY ?? 0.5, 0, 1)
  const x = (nw - cropW) * panX
  const y = (nh - cropH) * panY
  return {
    cropX: x,
    cropY: y,
    cropW,
    cropH,
    scaleX: winW / cropW,
    scaleY: winH / cropH,
  }
}

function photoWindow(slot) {
  const pad = slot.frame?.pad ?? 26
  const cap = slot.frame?.cap ?? 64
  return {
    x: pad,
    y: pad,
    w: Math.max(20, slot.geometry.w - pad * 2),
    h: Math.max(20, slot.geometry.h - pad * 2 - cap),
  }
}

function applyImageCrop(img, asset, win, photo) {
  const crop = computeCrop(asset, win.w, win.h, photo)
  img.set({
    left: win.x + win.w / 2,
    top: win.y + win.h / 2,
    originX: 'center',
    originY: 'center',
    width: crop.cropW,
    height: crop.cropH,
    cropX: crop.cropX,
    cropY: crop.cropY,
    scaleX: crop.scaleX,
    scaleY: crop.scaleY,
    flipX: !!photo.flipX,
    flipY: !!photo.flipY,
  })
  const innerRadius = Math.max(0, Number(photo.clipRadius) || 6)
  const clipW = crop.cropW
  const clipH = crop.cropH
  const localRadius = innerRadius / crop.scaleX
  img.clipPath = new Rect({
    width: clipW,
    height: clipH,
    rx: Math.min(clipW / 2, localRadius),
    ry: Math.min(clipH / 2, localRadius),
    originX: 'center',
    originY: 'center',
    left: 0,
    top: 0,
  })
  return crop
}

function buildFrameChildren(slot, asset) {
  const w = slot.geometry.w
  const h = slot.geometry.h
  const win = photoWindow(slot)
  const radius = slot.frame?.radius ?? 6
  const children = []

  const base = new Rect({
    left: 0,
    top: 0,
    originX: 'left',
    originY: 'top',
    width: w,
    height: h,
    fill: slot.frame?.color || '#FFFDF9',
    rx: radius,
    ry: radius,
    stroke: 'rgba(41,37,33,0.06)',
    strokeWidth: 1,
    part: 'frame',
  })
  children.push(base)

  if (asset?.el) {
    const img = new FabricImage(asset.el)
    img.set({ part: 'photo', assetId: slot.assetId })
    applyImageCrop(img, asset, win, { ...slot.photo, clipRadius: Math.min(8, slot.frame?.radius ?? 6) })
    const adjust = normalizeAdjust(slot.photo?.adjust)
    img.filters = buildFilters(adjust)
    if (img.filters.length) {
      try {
        img.applyFilters()
      } catch {
        // ignore filter backend issues
      }
    }
    children.push(img)
  } else {
    const phBg = new Rect({
      left: win.x,
      top: win.y,
      originX: 'left',
      originY: 'top',
      width: win.w,
      height: win.h,
      fill: '#EFE4D3',
      rx: Math.min(8, slot.frame?.radius ?? 6),
      ry: Math.min(8, slot.frame?.radius ?? 6),
      part: 'placeholder-bg',
    })
    const phText = new Textbox('Add a photo', {
      left: win.x + win.w / 2,
      top: win.y + win.h / 2,
      originX: 'center',
      originY: 'center',
      width: win.w * 0.8,
      fontFamily: 'Inter',
      fontSize: Math.max(14, Math.round(win.w * 0.045)),
      fill: '#A08872',
      textAlign: 'center',
      selectable: false,
      evented: false,
      part: 'placeholder',
    })
    children.push(phBg, phText)
  }

  const vignetteEl = getVignetteImageEl()
  if (vignetteEl) {
    const vig = new FabricImage(vignetteEl, {
      left: win.x,
      top: win.y,
      originX: 'left',
      originY: 'top',
      width: win.w,
      height: win.h,
      selectable: false,
      evented: false,
      opacity: clamp(normalizeAdjust(slot.photo?.adjust).vignette * 0.7, 0, 0.85),
      visible: normalizeAdjust(slot.photo?.adjust).vignette > 0.01,
      part: 'vignette',
    })
    children.push(vig)
  }

  return children
}

export function buildSlotGroup(slot, asset) {
  const children = buildFrameChildren(slot, asset)
  const group = new Group(children, {
    subTargetCheck: false,
    objectCaching: true,
    lockUniScaling: true,
  })
  if (slot.frame?.shadow !== false) {
    group.set(
      'shadow',
      new Shadow({
        color: 'rgba(41,37,33,0.26)',
        blur: 22,
        offsetX: 0,
        offsetY: 10,
      }),
    )
  }
  const t = slot.transform || {
    cx: slot.geometry.x + slot.geometry.w / 2,
    cy: slot.geometry.y + slot.geometry.h / 2,
    angle: 0,
    scaleX: 1,
    scaleY: 1,
  }
  group.set({
    customType: 'slot',
    slotId: slot.id,
    slotData: slot,
    left: t.cx,
    top: t.cy,
    originX: 'center',
    originY: 'center',
    angle: t.angle || 0,
    scaleX: t.scaleX || 1,
    scaleY: t.scaleY || 1,
  })
  return group
}

export function refreshSlotPhoto(group, slot, asset) {
  const img = getSlotImage(group)
  const win = photoWindow(slot)
  if (img && asset?.el) {
    img.setElement(asset.el)
    img.set({ assetId: slot.assetId })
    applyImageCrop(img, asset, win, { ...slot.photo, clipRadius: Math.min(8, slot.frame?.radius ?? 6) })
    const adjust = normalizeAdjust(slot.photo?.adjust)
    img.filters = buildFilters(adjust)
    try {
      img.applyFilters()
    } catch {
      // ignore
    }
    img.dirty = true
  }
  const vig = getSlotVignette(group)
  if (vig) {
    const strength = normalizeAdjust(slot.photo?.adjust).vignette
    vig.set({
      opacity: clamp(strength * 0.7, 0, 0.85),
      visible: strength > 0.01,
      part: 'vignette',
    })
  }
  group.set('slotData', slot)
  group.dirty = true
  return group
}

export function getSlotData(group) {
  return group?.slotData || null
}

export async function buildBackgroundObject(doc, assets) {
  const bg = doc.background || { type: 'solid', color: '#F7F1E8' }
  const board = doc.board
  const customType = 'background'
  if (bg.type === 'custom') {
    const asset = assets?.get?.(bg.assetId)
    if (asset?.el) {
      const img = new FabricImage(asset.el, { part: 'background-image' })
      const crop = computeCrop(asset, board.w, board.h, { zoom: 1, panX: 0.5, panY: 0.5 })
      img.set({
        left: board.w / 2,
        top: board.h / 2,
        originX: 'center',
        originY: 'center',
        width: crop.cropW,
        height: crop.cropH,
        cropX: crop.cropX,
        cropY: crop.cropY,
        scaleX: crop.scaleX,
        scaleY: crop.scaleY,
        selectable: false,
        evented: false,
        customType,
        backgroundData: bg,
      })
      return img
    }
  }
  const dataURL = backgroundToDataURL(bg, board) || backgroundToDataURL({ type: 'solid', color: '#F7F1E8' }, board)
  const el = await loadHTMLImage(dataURL)
  const img = new FabricImage(el, {
    left: 0,
    top: 0,
    originX: 'left',
    originY: 'top',
    selectable: false,
    evented: false,
    customType,
    backgroundData: bg,
  })
  img.scaleToWidth(board.w)
  img.set({ scaleY: board.h / (el.naturalHeight || board.h) })
  return img
}

export async function applyDocToCanvas(canvas, doc, assets, options = {}) {
  const { onProgress } = options
  canvas.clear()
  canvas.setDimensions({ width: doc.board.w, height: doc.board.h }, { backstoreOnly: true })
  canvas.backgroundColor = 'rgba(0,0,0,0)'
  const bg = await buildBackgroundObject(doc, assets)
  if (bg) canvas.add(bg)
  for (let i = 0; i < doc.slots.length; i += 1) {
    const slot = doc.slots[i]
    const asset = slot.assetId ? assets.get(slot.assetId) : null
    const group = buildSlotGroup(slot, asset)
    canvas.add(group)
    onProgress?.(i + 1, doc.slots.length)
  }
  if (doc.freeform?.length) {
    try {
      const objects = await util.enlivenObjects(doc.freeform)
      objects.forEach((obj) => {
        if (obj) canvas.add(obj)
      })
    } catch {
      // ignore broken freeform objects
    }
  }
  canvas.requestRenderAll()
  return canvas
}

export function captureFreeform(canvas) {
  return canvas
    .getObjects()
    .filter((o) => o.customType !== 'slot' && o.customType !== 'background')
    .map((o) => o.toObject(SERIALIZE_PROPS))
}

export function captureBackground(canvas) {
  const bg = getBackgroundObject(canvas)
  return bg?.backgroundData || null
}

export function captureDoc(canvas, meta) {
  const slots = canvas
    .getObjects()
    .filter((o) => o.customType === 'slot')
    .map((group) => {
      const data = { ...(group.slotData || {}) }
      data.transform = {
        cx: group.left,
        cy: group.top,
        angle: group.angle || 0,
        scaleX: group.scaleX || 1,
        scaleY: group.scaleY || 1,
      }
      return data
    })
  const background = captureBackground(canvas) || meta.background
  return {
    version: 1,
    layoutId: meta.layoutId,
    layoutOptions: meta.layoutOptions || null,
    board: { ...meta.board },
    background,
    slots,
    freeform: captureFreeform(canvas),
  }
}

export function syncSlotTransformFromGroup(group, doc) {
  const slot = doc.slots.find((s) => s.id === group.slotId)
  if (!slot) return
  slot.transform = {
    cx: group.left,
    cy: group.top,
    angle: group.angle || 0,
    scaleX: group.scaleX || 1,
    scaleY: group.scaleY || 1,
  }
  group.set('slotData', slot)
}

export function updateSlotOnCanvas(canvas, slot, asset, options = {}) {
  const group = findSlotGroup(canvas, slot.id)
  if (!group) return null
  refreshSlotPhoto(group, slot, asset)
  if (options.reorder) {
    canvas.sendObjectToBack(group)
    const bg = getBackgroundObject(canvas)
    if (bg) canvas.sendObjectToBack(bg)
  }
  canvas.requestRenderAll()
  return group
}

export function rebuildSlotOnCanvas(canvas, slot, asset) {
  const old = findSlotGroup(canvas, slot.id)
  const active = canvas.getActiveObject()
  if (old) {
    canvas.remove(old)
  }
  const group = buildSlotGroup(slot, asset)
  canvas.add(group)
  canvas.sendObjectToBack(group)
  const bg = getBackgroundObject(canvas)
  if (bg) canvas.sendObjectToBack(bg)
  if (active && active.slotId === slot.id) {
    canvas.setActiveObject(group)
  }
  canvas.requestRenderAll()
  return group
}

export async function replaceBackgroundOnCanvas(canvas, doc, assets) {
  const old = getBackgroundObject(canvas)
  if (old) canvas.remove(old)
  const bg = await buildBackgroundObject(doc, assets)
  if (bg) {
    canvas.add(bg)
    canvas.sendObjectToBack(bg)
  }
  canvas.requestRenderAll()
  return bg
}

export function createTextObject(options = {}) {
  const {
    text = 'Your caption',
    left = 120,
    top = 120,
    fontFamily = 'Caveat',
    fontSize = 48,
    fill = '#292521',
    textAlign = 'center',
    width = 420,
    angle = 0,
    charSpacing = 0,
    shadow = false,
    textRole = 'caption',
  } = options
  const textbox = new Textbox(text, {
    left,
    top,
    originX: 'center',
    originY: 'center',
    width,
    fontFamily,
    fontSize,
    fill,
    textAlign,
    angle,
    charSpacing,
    editable: true,
    customType: 'text',
    textRole,
  })
  if (shadow) {
    textbox.set(
      'shadow',
      new Shadow({ color: 'rgba(41,37,33,0.28)', blur: 5, offsetX: 2, offsetY: 2 }),
    )
  }
  return textbox
}

export async function createStickerObject(sticker, color, accent, left, top) {
  const dataURL = stickerDataURL(sticker, color, accent)
  const el = await loadHTMLImage(dataURL)
  const maxDim = 130
  const scale = maxDim / Math.max(sticker.w, sticker.h)
  const img = new FabricImage(el, {
    left,
    top,
    originX: 'center',
    originY: 'center',
    scaleX: scale,
    scaleY: scale,
    customType: 'sticker',
    stickerId: sticker.id,
    stickerColor: color,
    stickerAccent: accent,
  })
  return img
}

export async function updateStickerColor(obj, sticker, color, accent) {
  const dataURL = stickerDataURL(sticker, color, accent)
  const el = await loadHTMLImage(dataURL)
  obj.setElement(el)
  obj.set({ stickerColor: color, stickerAccent: accent })
  obj.dirty = true
  return obj
}

export function makeCanvas(element) {
  const canvas = new Canvas(element, {
    preserveObjectStacking: true,
    selection: true,
    backgroundColor: 'rgba(0,0,0,0)',
    controlsAboveOverlay: true,
  })
  canvas.selectionColor = 'rgba(121, 92, 75, 0.08)'
  canvas.selectionBorderColor = 'rgba(121, 92, 75, 0.35)'
  canvas.selectionLineWidth = 1
  return canvas
}

export function setBrush(canvas, { color = '#292521', width = 6 } = {}) {
  canvas.isDrawingMode = true
  canvas.freeDrawingBrush = new PencilBrush(canvas)
  canvas.freeDrawingBrush.color = color
  canvas.freeDrawingBrush.width = width
}

export function disableDrawing(canvas) {
  canvas.isDrawingMode = false
}

export function makeId() {
  return uid('obj')
}
