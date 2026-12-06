import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ActiveSelection, Shadow, util } from 'fabric'
import CanvasStage from '../components/editor/CanvasStage'
import EditorTopBar from '../components/editor/EditorTopBar'
import LeftSidebar from '../components/editor/LeftSidebar'
import RightSidebar from '../components/editor/RightSidebar'
import MobileDock from '../components/editor/MobileDock'
import WebcamModal from '../components/editor/WebcamModal'
import ExportModal from '../components/editor/ExportModal'
import PreviewModal from '../components/editor/PreviewModal'
import ShareModal from '../components/editor/ShareModal'
import BeforeAfterModal from '../components/editor/BeforeAfterModal'
import CropModal from '../components/editor/CropModal'
import ConfirmDialog from '../components/editor/ConfirmDialog'
import Drawer from '../components/ui/Drawer'
import Spinner from '../components/ui/Spinner'
import {
  SERIALIZE_PROPS,
  applyDocToCanvas,
  captureDoc,
  createStickerObject,
  createTextObject,
  disableDrawing,
  getBackgroundObject,
  rebuildSlotOnCanvas,
  replaceBackgroundOnCanvas,
  setBrush,
  syncSlotTransformFromGroup,
  updateSlotOnCanvas,
  updateStickerColor,
} from '../lib/engine'
import { createDoc, getLayout } from '../lib/layouts'
import { createDocFromTemplate, getTemplate } from '../lib/templates'
import { normalizeAdjust, presetAdjust } from '../lib/filters'
import { STICKER_DEFAULT_ACCENT, STICKER_DEFAULT_COLOR, getSticker } from '../lib/stickers'
import { ACCEPT_STRING, loadHTMLImage, makeThumbnail, polishFiles, processImageFile } from '../lib/image'
import { getAssets, getProject, putAssets, saveProject } from '../lib/db'
import { exportDataURL } from '../lib/export'
import { deepClone, uid } from '../lib/utils'
import { toast } from '../store/toast'
import useKeyboardShortcuts from '../hooks/useKeyboardShortcuts'

function countDrawings(doc) {
  if (!doc?.freeform?.length) return 0
  return doc.freeform.filter((o) => o.customType === 'drawing' || o.type === 'path').length
}

function collectAssetIds(doc) {
  const ids = new Set()
  doc?.slots?.forEach((slot) => {
    if (slot.assetId) ids.add(slot.assetId)
  })
  if (doc?.background?.type === 'custom' && doc.background.assetId) ids.add(doc.background.assetId)
  return Array.from(ids)
}

export default function Editor() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()

  const [canvas, setCanvas] = useState(null)
  const canvasRef = useRef(null)
  canvasRef.current = canvas
  const assetsRef = useRef(new Map())
  const docRef = useRef(null)
  const metaRef = useRef({ id: null, name: 'Untitled creation', templateId: null, favorite: false })
  const historyRef = useRef({ past: [], future: [] })
  const dragSnapRef = useRef(null)
  const textSnapRef = useRef(null)
  const suppressRef = useRef(0)
  const appliedRef = useRef(false)
  const dirtyRef = useRef(false)
  const replaceTargetRef = useRef(null)
  const replaceInputRef = useRef(null)
  const compareSnapRef = useRef(null)

  const [doc, setDoc] = useState(null)
  const [assetList, setAssetList] = useState([])
  const [meta, setMeta] = useState({ id: null, name: 'Untitled creation', templateId: null, favorite: false })
  const [selection, setSelection] = useState(null)
  const [status, setStatus] = useState('loading')
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [historyState, setHistoryState] = useState({ undo: 0, redo: 0 })
  const [leftTab, setLeftTab] = useState('photos')
  const [mobilePanel, setMobilePanel] = useState(null)
  const [drawing, setDrawing] = useState(false)
  const [drawColor, setDrawColor] = useState('#292521')
  const [drawWidth, setDrawWidth] = useState(6)
  const [strokes, setStrokes] = useState(0)
  const [filesLoading, setFilesLoading] = useState(false)
  const [bgUploading, setBgUploading] = useState(false)
  const [activeModal, setActiveModal] = useState(null)
  const [pendingLayout, setPendingLayout] = useState(null)
  const [resetMode, setResetMode] = useState(null)
  const [stickerColors, setStickerColors] = useState({ color: STICKER_DEFAULT_COLOR, accent: STICKER_DEFAULT_ACCENT })
  const [compareData, setCompareData] = useState({ loading: false, before: null, after: null, error: null })

  const board = doc?.board || getLayout('strip-4').board
  const layout = doc ? getLayout(doc.layoutId, doc.layoutOptions || {}) : getLayout('strip-4')
  const selectedSlot = selection?.type === 'slot' ? doc?.slots?.find((s) => s.id === selection.slotId) : null
  const selectedSticker = selection?.type === 'sticker' ? selection.object : null
  const assetOfSlot = selectedSlot?.assetId ? assetsRef.current.get(selectedSlot.assetId) : null

  function markDirty() {
    dirtyRef.current = true
    setDirty(true)
  }

  function syncHistoryState() {
    setHistoryState({
      undo: historyRef.current.past.length,
      redo: historyRef.current.future.length,
    })
  }

  function pushHistory(snapshot) {
    if (!snapshot) return
    const past = historyRef.current.past
    past.push(deepClone(snapshot))
    if (past.length > 40) past.shift()
    historyRef.current.future = []
    syncHistoryState()
  }

  function recordAction() {
    if (docRef.current) pushHistory(docRef.current)
  }

  function syncDoc(options = {}) {
    const c = canvasRef.current
    if (!c || !docRef.current) return
    if (options.record) pushHistory(options.before || docRef.current)
    const next = deepClone(
      captureDoc(c, {
        layoutId: docRef.current.layoutId,
        layoutOptions: docRef.current.layoutOptions,
        board: docRef.current.board,
        background: docRef.current.background,
      }),
    )
    docRef.current = next
    setDoc(next)
    setStrokes(countDrawings(next))
    markDirty()
  }

  async function loadSnapshot(next) {
    const c = canvasRef.current
    if (!c) return
    disableDrawing(c)
    setDrawing(false)
    suppressRef.current += 1
    try {
      await applyDocToCanvas(c, next, assetsRef.current)
    } finally {
      suppressRef.current -= 1
    }
    c.discardActiveObject?.()
    c.requestRenderAll()
    setSelection(null)
    docRef.current = next
    setDoc(next)
    setStrokes(countDrawings(next))
    setAssetList(Array.from(assetsRef.current.values()))
    markDirty()
  }

  function setMetaBoth(patch) {
    const next = { ...metaRef.current, ...patch }
    metaRef.current = next
    setMeta(next)
  }

  async function loadAssetsByIds(ids) {
    if (!ids.length) return []
    const records = await getAssets(ids)
    for (const record of records) {
      try {
        const el = await loadHTMLImage(record.dataURL)
        assetsRef.current.set(record.id, { ...record, el })
      } catch {
        // skip unreadable asset
      }
    }
    setAssetList(Array.from(assetsRef.current.values()))
    return records
  }

  async function loadAssetsFromDoc(nextDoc) {
    return loadAssetsByIds(collectAssetIds(nextDoc))
  }

  useEffect(() => {
    let cancelled = false

    async function init() {
      setStatus('loading')
      appliedRef.current = false
      assetsRef.current = new Map()
      historyRef.current = { past: [], future: [] }
      syncHistoryState()
      setDirty(false)
      dirtyRef.current = false

      try {
        let initialDoc = null
        let initialMeta = { id: null, name: 'Untitled creation', templateId: null, favorite: false }

        if (id) {
          const record = await getProject(id)
          if (record) {
            initialDoc = record.doc
            initialMeta = {
              id: record.id,
              name: record.name,
              templateId: record.templateId || null,
              favorite: !!record.favorite,
            }
            await loadAssetsFromDoc(record.doc)
          }
        }

        if (!initialDoc) {
          const templateId = searchParams.get('template')
          const template = templateId ? getTemplate(templateId) : null
          const navState = location.state

          if (template) {
            const built = createDocFromTemplate(template)
            initialDoc = built.doc
            initialMeta = { ...initialMeta, name: template.name, templateId: template.id }
          } else if (navState?.layoutId === 'custom') {
            initialDoc = createDoc('custom', { rows: navState.rows, cols: navState.cols })
            if (navState.backgroundColor) {
              initialDoc.background = { ...initialDoc.background, type: 'solid', color: navState.backgroundColor }
            }
            if (navState.frameColor) {
              initialDoc.slots.forEach((slot) => {
                slot.frame.color = navState.frameColor
              })
            }
            if (navState.assetIds?.length) {
              await loadAssetsByIds(navState.assetIds)
              navState.assetIds.forEach((assetId, index) => {
                if (initialDoc.slots[index]) initialDoc.slots[index].assetId = assetId
              })
            }
            initialMeta = { ...initialMeta, name: 'Custom collage' }
          } else {
            initialDoc = createDoc('strip-4')
          }
        }

        if (cancelled) return
        docRef.current = initialDoc
        metaRef.current = initialMeta
        setMeta(initialMeta)
        setDoc(initialDoc)
        setStrokes(countDrawings(initialDoc))
        setStatus('ready')
      } catch (err) {
        if (cancelled) return
        toast.error('Could not open the studio', err?.message || 'Please try again.')
        const fallback = createDoc('strip-4')
        docRef.current = fallback
        setDoc(fallback)
        setStatus('ready')
      }
    }

    init()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!canvas || !doc || appliedRef.current) return
    appliedRef.current = true
    suppressRef.current += 1
    applyDocToCanvas(canvas, doc, assetsRef.current)
      .catch(() => {})
      .finally(() => {
        suppressRef.current -= 1
        canvas.requestRenderAll()
      })
  }, [canvas, doc])

  useEffect(() => {
    if (!canvas) return undefined

    const refreshSelection = () => {
      const objects = canvas.getActiveObjects?.() || []
      if (!objects.length) {
        setSelection(null)
        return
      }
      if (objects.length > 1) {
        setSelection({ type: 'multiple', objects, count: objects.length })
        return
      }
      const object = objects[0]
      if (object.customType === 'slot') {
        setSelection({ type: 'slot', slotId: object.slotId, object })
      } else if (object.customType === 'text' || object.type === 'textbox') {
        setSelection({ type: 'text', object })
      } else if (object.customType === 'sticker') {
        setSelection({ type: 'sticker', object })
      } else if (object.customType === 'drawing' || object.type === 'path') {
        setSelection({ type: 'drawing', object })
      } else if (object.customType !== 'background') {
        setSelection({ type: 'object', object })
      } else {
        setSelection(null)
      }
    }

    const onBeforeTransform = () => {
      dragSnapRef.current = deepClone(docRef.current)
    }

    const onModified = () => {
      if (suppressRef.current > 0 || !docRef.current) return
      const snap = dragSnapRef.current
      dragSnapRef.current = null
      const objects = canvas.getActiveObjects?.() || []
      objects.forEach((object) => {
        if (object.customType === 'slot') syncSlotTransformFromGroup(object, docRef.current)
      })
      syncDoc({ record: !!snap, before: snap })
    }

    const onPathCreated = (event) => {
      if (event.path) {
        event.path.set({ customType: 'drawing' })
        event.path.setCoords?.()
      }
      syncDoc({ record: true })
      canvas.requestRenderAll()
    }

    const onTextEditingEntered = () => {
      textSnapRef.current = deepClone(docRef.current)
    }

    const onTextChanged = () => {
      setSelection((prev) => (prev ? { ...prev } : prev))
    }

    const onEditingExited = () => {
      const snap = textSnapRef.current
      textSnapRef.current = null
      syncDoc({ record: !!snap, before: snap })
    }

    canvas.on('selection:created', refreshSelection)
    canvas.on('selection:updated', refreshSelection)
    canvas.on('selection:cleared', refreshSelection)
    canvas.on('before:transform', onBeforeTransform)
    canvas.on('object:modified', onModified)
    canvas.on('path:created', onPathCreated)
    canvas.on('text:editing:entered', onTextEditingEntered)
    canvas.on('text:changed', onTextChanged)
    canvas.on('text:editing:exited', onEditingExited)

    return () => {
      canvas.off('selection:created', refreshSelection)
      canvas.off('selection:updated', refreshSelection)
      canvas.off('selection:cleared', refreshSelection)
      canvas.off('before:transform', onBeforeTransform)
      canvas.off('object:modified', onModified)
      canvas.off('path:created', onPathCreated)
      canvas.off('text:editing:entered', onTextEditingEntered)
      canvas.off('text:changed', onTextChanged)
      canvas.off('text:editing:exited', onEditingExited)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvas])

  useEffect(() => {
    if (!drawing || !canvas) return
    setBrush(canvas, { color: drawColor, width: drawWidth })
  }, [drawing, drawColor, drawWidth, canvas])

  function resolveSlots(applyAll) {
    const current = docRef.current
    if (!current) return []
    if (applyAll) return current.slots
    const active = (canvasRef.current?.getActiveObjects?.() || []).filter((o) => o.customType === 'slot')
    if (!active.length) return current.slots
    const ids = new Set(active.map((o) => o.slotId))
    return current.slots.filter((slot) => ids.has(slot.id))
  }

  function assetFor(slot) {
    return slot?.assetId ? assetsRef.current.get(slot.assetId) : null
  }

  function applyFrame(patch, applyAll) {
    const current = docRef.current
    if (!current) return
    if (patch.reset) {
      recordAction()
      current.slots.forEach((slot) => {
        slot.frame = { ...slot.frame, color: '#FFFDF9', pad: 26, cap: 64, radius: 6, shadow: true }
        rebuildSlotOnCanvas(canvasRef.current, slot, assetFor(slot))
      })
      canvasRef.current?.requestRenderAll()
      syncDoc()
      return
    }
    const isSlider = 'pad' in patch || 'cap' in patch || 'radius' in patch
    if (!isSlider) recordAction()
    const slots = resolveSlots(applyAll)
    slots.forEach((slot) => {
      slot.frame = { ...slot.frame, ...patch }
      rebuildSlotOnCanvas(canvasRef.current, slot, assetFor(slot))
    })
    canvasRef.current?.requestRenderAll()
    syncDoc()
  }

  function updatePhoto(patch, applyAll) {
    const current = docRef.current
    if (!current) return
    if (patch.rotate90) {
      const groups = (canvasRef.current?.getActiveObjects?.() || []).filter((o) => o.customType === 'slot')
      if (!groups.length) return
      recordAction()
      groups.forEach((group) => {
        group.set('angle', (group.angle || 0) + 90)
        group.setCoords()
        syncSlotTransformFromGroup(group, current)
      })
      canvasRef.current?.requestRenderAll()
      syncDoc()
      return
    }
    const isContinuous = 'zoom' in patch || 'panX' in patch || 'panY' in patch
    if (!isContinuous) recordAction()
    const photoPatch = { ...patch }
    delete photoPatch.rotate90
    const slots = resolveSlots(applyAll)
    slots.forEach((slot) => {
      slot.photo = { ...slot.photo, ...photoPatch }
      updateSlotOnCanvas(canvasRef.current, slot, assetFor(slot))
    })
    syncDoc()
  }

  function updateAdjust(key, value, applyAll) {
    const slots = resolveSlots(applyAll)
    slots.forEach((slot) => {
      const nextAdjust = normalizeAdjust(slot.photo.adjust)
      slot.photo = { ...slot.photo, preset: 'custom', adjust: { ...nextAdjust, [key]: value } }
      updateSlotOnCanvas(canvasRef.current, slot, assetFor(slot))
    })
    syncDoc()
  }

  function applyPreset(presetId, applyAll) {
    recordAction()
    const slots = resolveSlots(applyAll)
    slots.forEach((slot) => {
      slot.photo = { ...slot.photo, preset: presetId, adjust: presetAdjust(presetId) }
      updateSlotOnCanvas(canvasRef.current, slot, assetFor(slot))
    })
    syncDoc()
  }

  function resetAdjust(applyAll) {
    recordAction()
    const slots = resolveSlots(applyAll)
    slots.forEach((slot) => {
      slot.photo = { ...slot.photo, preset: 'original', adjust: presetAdjust('original') }
      updateSlotOnCanvas(canvasRef.current, slot, assetFor(slot))
    })
    syncDoc()
  }

  function resetCrop() {
    recordAction()
    const slots = resolveSlots(false)
    slots.forEach((slot) => {
      slot.photo = { ...slot.photo, zoom: 1, panX: 0.5, panY: 0.5, flipX: false, flipY: false }
      updateSlotOnCanvas(canvasRef.current, slot, assetFor(slot))
    })
    syncDoc()
  }

  function findTargetSlot(preferred) {
    const current = docRef.current
    if (!current) return null
    if (preferred) return preferred
    if (selectedSlot) {
      const match = current.slots.find((slot) => slot.id === selectedSlot.id)
      if (match) return match
    }
    return current.slots.find((slot) => !slot.assetId) || current.slots[0] || null
  }

  function assignIdsToSlots(ids) {
    const current = docRef.current
    if (!current || !ids.length) return
    let first = true
    ids.forEach((assetId) => {
      const slot = first ? findTargetSlot(null) : current.slots.find((s) => !s.assetId)
      first = false
      const target = slot || current.slots[0]
      if (!target) return
      target.assetId = assetId
      target.photo = { ...target.photo, zoom: 1, panX: 0.5, panY: 0.5, flipX: false, flipY: false }
      rebuildSlotOnCanvas(canvasRef.current, target, assetsRef.current.get(assetId))
    })
  }

  async function createAsset(processed) {
    const assetId = uid('asset')
    const el = await loadHTMLImage(processed.dataURL)
    assetsRef.current.set(assetId, {
      id: assetId,
      dataURL: processed.dataURL,
      width: processed.width,
      height: processed.height,
      name: processed.name,
      el,
    })
    return assetId
  }

  async function handleFiles(files) {
    const accepted = polishFiles(files)
    if (!accepted.length) {
      toast.error('Unsupported file', 'Please use a JPG, PNG or WebP image.')
      return
    }
    setFilesLoading(true)
    const ids = []
    for (const file of accepted) {
      try {
        const processed = await processImageFile(file)
        const assetId = await createAsset(processed)
        ids.push(assetId)
      } catch (err) {
        toast.error('Could not add photo', err?.message || 'Try a different image.')
      }
    }
    setFilesLoading(false)
    if (!ids.length) return
    setAssetList(Array.from(assetsRef.current.values()))
    recordAction()
    assignIdsToSlots(ids)
    syncDoc()
    toast.success('Photos added', `${ids.length} photo${ids.length === 1 ? '' : 's'} added to your board.`)
  }

  async function handleCaptures(records) {
    if (!records?.length) return
    try {
      const ids = []
      for (const record of records) {
        const assetId = await createAsset(record)
        ids.push(assetId)
      }
      setAssetList(Array.from(assetsRef.current.values()))
      recordAction()
      assignIdsToSlots(ids)
      syncDoc()
    } catch (err) {
      toast.error('Could not add captures', err?.message || 'Please try again.')
    }
  }

  function assignAsset(assetId) {
    const slot = findTargetSlot(null)
    if (!slot) {
      toast.info('No frame available', 'Add a layout with photo frames first.')
      return
    }
    recordAction()
    slot.assetId = assetId
    slot.photo = { ...slot.photo, zoom: 1, panX: 0.5, panY: 0.5, flipX: false, flipY: false }
    const group = rebuildSlotOnCanvas(canvasRef.current, slot, assetsRef.current.get(assetId))
    if (group) canvasRef.current?.setActiveObject(group)
    syncDoc()
  }

  function openReplace() {
    const slot = findTargetSlot(null)
    if (!slot) return
    replaceTargetRef.current = slot.id
    replaceInputRef.current?.click()
  }

  async function handleReplaceFile(file) {
    if (!file) return
    try {
      const processed = await processImageFile(file)
      const assetId = await createAsset(processed)
      setAssetList(Array.from(assetsRef.current.values()))
      const current = docRef.current
      const slot = current?.slots?.find((s) => s.id === replaceTargetRef.current) || findTargetSlot(null)
      if (!slot) return
      recordAction()
      slot.assetId = assetId
      slot.photo = { ...slot.photo, zoom: 1, panX: 0.5, panY: 0.5, flipX: false, flipY: false }
      const group = rebuildSlotOnCanvas(canvasRef.current, slot, assetsRef.current.get(assetId))
      if (group) canvasRef.current?.setActiveObject(group)
      syncDoc()
      toast.success('Photo replaced')
    } catch (err) {
      toast.error('Could not replace photo', err?.message || 'Try a different image.')
    }
  }

  function addText(config = {}) {
    const c = canvasRef.current
    const current = docRef.current
    if (!c || !current) return
    if (c.isDrawingMode) {
      disableDrawing(c)
      setDrawing(false)
    }
    recordAction()
    const text = createTextObject({
      text: config.text || 'Your caption',
      fontFamily: config.fontFamily || 'Caveat',
      fontSize: config.fontSize || 52,
      fill: config.fill || '#292521',
      textRole: config.textRole || 'caption',
      charSpacing: config.charSpacing || 0,
      width: Math.min(520, current.board.w * 0.6),
      left: current.board.w / 2,
      top: current.board.h * 0.5,
      angle: config.charSpacing ? 0 : -2,
    })
    c.add(text)
    c.setActiveObject(text)
    c.requestRenderAll()
    syncDoc()
  }

  async function addSticker(stickerId, color = stickerColors.color, accent = stickerColors.accent) {
    const c = canvasRef.current
    const current = docRef.current
    const sticker = getSticker(stickerId)
    if (!c || !current || !sticker) return
    recordAction()
    try {
      const object = await createStickerObject(
        sticker,
        color,
        accent,
        current.board.w / 2 + (Math.random() - 0.5) * 60,
        current.board.h / 2 + (Math.random() - 0.5) * 60,
      )
      c.add(object)
      c.setActiveObject(object)
      c.requestRenderAll()
      setStickerColors({ color, accent })
      syncDoc()
    } catch (err) {
      toast.error('Could not add sticker', err?.message || 'Please try again.')
    }
  }

  async function recolorSticker(color, accent) {
    setStickerColors({ color, accent })
    const object = selection?.type === 'sticker' ? selection.object : null
    if (!object) return
    const sticker = getSticker(object.stickerId)
    if (!sticker) return
    recordAction()
    await updateStickerColor(object, sticker, color, accent)
    object.setCoords?.()
    canvasRef.current?.requestRenderAll()
    setSelection((prev) => (prev ? { ...prev } : prev))
    syncDoc()
  }

  function updateSticker(patch) {
    const object = selection?.type === 'sticker' ? selection.object : null
    if (!object) return
    if ('flipX' in patch) recordAction()
    if ('scaleTo' in patch) {
      const natural = object.width || 120
      const scale = Math.max(0.1, patch.scaleTo / natural)
      object.set({ scaleX: scale, scaleY: scale })
    }
    if ('angle' in patch) object.set({ angle: patch.angle })
    if ('flipX' in patch) object.set({ flipX: patch.flipX })
    object.setCoords?.()
    canvasRef.current?.requestRenderAll()
    syncDoc()
  }

  function updateText(patch) {
    const object = selection?.type === 'text' ? selection.object : null
    if (!object) return
    if (patch.toggleShadow !== undefined) {
      object.set(
        'shadow',
        patch.toggleShadow
          ? new Shadow({ color: 'rgba(41,37,33,0.3)', blur: 6, offsetX: 2, offsetY: 2 })
          : null,
      )
    } else {
      object.set(patch)
    }
    object.setCoords?.()
    canvasRef.current?.requestRenderAll()
    setSelection((prev) => (prev ? { ...prev } : prev))
    syncDoc()
  }

  function updateDrawing(patch) {
    const object = selection?.type === 'drawing' ? selection.object : null
    if (!object) return
    object.set(patch)
    object.setCoords?.()
    canvasRef.current?.requestRenderAll()
    syncDoc()
  }

  function handleOrder(direction) {
    const c = canvasRef.current
    const active = c?.getActiveObjects?.() || []
    if (!c || !active.length) return
    recordAction()
    active.forEach((object) => {
      if (direction === 'forward') c.bringObjectForward(object)
      else if (direction === 'backward') c.sendObjectBackwards(object)
      else if (direction === 'front') c.bringObjectToFront(object)
      else c.sendObjectToBack(object)
    })
    const bg = getBackgroundObject(c)
    if (bg) c.sendObjectToBack(bg)
    c.requestRenderAll()
    syncDoc()
  }

  async function duplicateSelected() {
    const c = canvasRef.current
    const active = (c?.getActiveObjects?.() || []).filter(
      (object) => object.customType !== 'slot' && object.customType !== 'background',
    )
    if (!c || !active.length) {
      toast.info('Nothing to duplicate', 'Select text, a sticker or a drawing first.')
      return
    }
    recordAction()
    const serialized = active.map((object) => object.toObject(SERIALIZE_PROPS))
    const clones = await util.enlivenObjects(serialized)
    const added = clones.filter(Boolean)
    added.forEach((object) => {
      object.set({ left: (object.left || 0) + 26, top: (object.top || 0) + 26 })
      object.setCoords?.()
      c.add(object)
    })
    if (added.length === 1) {
      c.setActiveObject(added[0])
    } else if (added.length > 1) {
      c.setActiveObject(new ActiveSelection(added, { canvas: c }))
    }
    c.requestRenderAll()
    syncDoc()
  }

  function deleteSelected() {
    const c = canvasRef.current
    const current = docRef.current
    const active = c?.getActiveObjects?.() || []
    if (!c || !current || !active.length) return
    recordAction()
    active.forEach((object) => {
      if (object.customType === 'slot') {
        const slot = current.slots.find((s) => s.id === object.slotId)
        if (slot) {
          slot.assetId = null
          rebuildSlotOnCanvas(c, slot, null)
        }
      } else if (object.customType !== 'background') {
        c.remove(object)
      }
    })
    c.discardActiveObject?.()
    setSelection(null)
    c.requestRenderAll()
    syncDoc()
  }

  function toggleDrawing() {
    const c = canvasRef.current
    if (!c) return
    if (drawing) {
      disableDrawing(c)
      setDrawing(false)
    } else {
      c.discardActiveObject?.()
      setSelection(null)
      setBrush(c, { color: drawColor, width: drawWidth })
      setDrawing(true)
    }
  }

  function clearDrawings() {
    const c = canvasRef.current
    if (!c) return
    const paths = c.getObjects().filter((o) => o.customType === 'drawing' || o.type === 'path')
    if (!paths.length) return
    recordAction()
    paths.forEach((path) => c.remove(path))
    c.requestRenderAll()
    syncDoc()
  }

  function applyBackground(nextBackground) {
    const current = docRef.current
    const c = canvasRef.current
    if (!current || !c) return
    recordAction()
    current.background = { ...nextBackground }
    replaceBackgroundOnCanvas(c, current, assetsRef.current)
      .then(() => syncDoc())
      .catch((err) => toast.error('Could not update background', err?.message))
  }

  async function uploadBackground(file) {
    setBgUploading(true)
    try {
      const processed = await processImageFile(file)
      const assetId = await createAsset(processed)
      setAssetList(Array.from(assetsRef.current.values()))
      const current = docRef.current
      const c = canvasRef.current
      if (!current || !c) return
      recordAction()
      current.background = { type: 'custom', assetId }
      await replaceBackgroundOnCanvas(c, current, assetsRef.current)
      syncDoc()
      toast.success('Background updated')
    } catch (err) {
      toast.error('Could not use that background', err?.message || 'Try a different image.')
    } finally {
      setBgUploading(false)
    }
  }

  function changeLayoutRequest(layoutId, options = {}) {
    const current = docRef.current
    if (!current) return
    const hasContent = current.slots.some((slot) => slot.assetId) || current.freeform.length > 0
    if (!hasContent) {
      applyLayout(layoutId, options)
      return
    }
    setPendingLayout({ layoutId, options })
    setActiveModal('layout')
  }

  async function applyLayout(layoutId, options = {}) {
    const current = docRef.current
    const c = canvasRef.current
    if (!current || !c) return
    recordAction()
    const next = createDoc(layoutId, options)
    next.background = deepClone(current.background)
    next.freeform = deepClone(current.freeform)
    const oldSlotsWithPhotos = current.slots.filter((slot) => slot.assetId)
    const photos = oldSlotsWithPhotos.map((slot) => slot.assetId)
    next.slots.forEach((slot, index) => {
      if (photos[index]) {
        const source = oldSlotsWithPhotos[index]
        slot.assetId = photos[index]
        slot.photo = {
          ...slot.photo,
          preset: source.photo.preset,
          adjust: deepClone(source.photo.adjust),
          zoom: source.photo.zoom,
          panX: source.photo.panX,
          panY: source.photo.panY,
          flipX: source.photo.flipX,
          flipY: source.photo.flipY,
        }
      }
    })
    const styleSource = current.slots[0]
    if (styleSource) {
      next.slots.forEach((slot) => {
        slot.frame.color = styleSource.frame.color
        slot.frame.radius = styleSource.frame.radius
      })
    }
    await loadSnapshot(next)
    setActiveModal(null)
    setPendingLayout(null)
  }

  function confirmLayout() {
    if (!pendingLayout) return
    applyLayout(pendingLayout.layoutId, pendingLayout.options)
  }

  function requestReset(mode = 'reset') {
    setResetMode(mode)
    setActiveModal('reset')
  }

  async function confirmReset() {
    const current = docRef.current
    if (!current) return
    recordAction()
    const next =
      resetMode === 'clear'
        ? createDoc('strip-4')
        : createDoc(current.layoutId, current.layoutOptions || {})
    await loadSnapshot(next)
    setActiveModal(null)
    setResetMode(null)
    toast.success(resetMode === 'clear' ? 'Started over' : 'Project reset')
  }

  function undo() {
    const h = historyRef.current
    if (!h.past.length) return
    const previous = h.past.pop()
    h.future.push(deepClone(docRef.current))
    syncHistoryState()
    loadSnapshot(previous)
  }

  function redo() {
    const h = historyRef.current
    if (!h.future.length) return
    const next = h.future.pop()
    h.past.push(deepClone(docRef.current))
    syncHistoryState()
    loadSnapshot(next)
  }

  function openCrop() {
    if (!selectedSlot?.assetId) {
      toast.info('No photo to crop', 'Add a photo to this frame first.')
      return
    }
    setActiveModal('crop')
  }

  function applyCrop(patch) {
    const current = docRef.current
    const slot = current?.slots?.find((s) => s.id === selection?.slotId)
    if (!current || !slot) return
    recordAction()
    slot.photo = { ...slot.photo, ...patch }
    updateSlotOnCanvas(canvasRef.current, slot, assetFor(slot))
    syncDoc()
  }

  async function openCompare() {
    const c = canvasRef.current
    if (!c || !docRef.current) return
    setActiveModal('compare')
    setCompareData({ loading: true, before: null, after: null, error: null })
    try {
      const after = exportDataURL(c, { format: 'png', multiplier: 1.5 })
      compareSnapRef.current = docRef.current.slots.map((slot) => ({
        id: slot.id,
        adjust: deepClone(slot.photo.adjust),
        preset: slot.photo.preset,
      }))
      docRef.current.slots.forEach((slot) => {
        slot.photo = { ...slot.photo, preset: 'original', adjust: presetAdjust('original') }
        updateSlotOnCanvas(c, slot, assetFor(slot))
      })
      c.requestRenderAll()
      const before = exportDataURL(c, { format: 'png', multiplier: 1.5 })
      const snapshot = compareSnapRef.current || []
      snapshot.forEach((entry) => {
        const slot = docRef.current.slots.find((s) => s.id === entry.id)
        if (slot) {
          slot.photo = { ...slot.photo, adjust: entry.adjust, preset: entry.preset }
          updateSlotOnCanvas(c, slot, assetFor(slot))
        }
      })
      c.requestRenderAll()
      compareSnapRef.current = null
      setCompareData({ loading: false, before: before.dataURL, after: after.dataURL, error: null })
    } catch (err) {
      setCompareData({ loading: false, before: null, after: null, error: err?.message || 'Could not render comparison.' })
    }
  }

  async function saveCurrent(options = {}) {
    const c = canvasRef.current
    if (!c || !docRef.current) return
    const wasNew = !metaRef.current.id
    setSaving(true)
    try {
      const snapshot = deepClone(
        captureDoc(c, {
          layoutId: docRef.current.layoutId,
          layoutOptions: docRef.current.layoutOptions,
          board: docRef.current.board,
          background: docRef.current.background,
        }),
      )
      c.discardActiveObject?.()
      c.requestRenderAll()
      const thumbnail = makeThumbnail(c, 480)
      const ids = collectAssetIds(snapshot)
      const assetRecords = ids
        .map((assetId) => assetsRef.current.get(assetId))
        .filter(Boolean)
        .map((asset) => ({
          id: asset.id,
          dataURL: asset.dataURL,
          width: asset.width,
          height: asset.height,
          name: asset.name,
        }))
      await putAssets(assetRecords)
      const record = await saveProject({
        id: metaRef.current.id || undefined,
        name: metaRef.current.name || 'Untitled creation',
        thumbnail,
        doc: snapshot,
        templateId: metaRef.current.templateId,
        favorite: metaRef.current.favorite,
      })
      setMetaBoth({ id: record.id, name: record.name, templateId: record.templateId, favorite: record.favorite })
      docRef.current = snapshot
      setDoc(snapshot)
      dirtyRef.current = false
      setDirty(false)
      if (wasNew) navigate(`/editor/${record.id}`, { replace: true })
      if (!options.silent) toast.success('Project saved', 'Find it any time in My Creations.')
    } catch (err) {
      toast.error('Could not save project', err?.message || 'Please try again.')
    } finally {
      setSaving(false)
    }
  }

  useEffect(() => {
    const timer = setInterval(() => {
      if (dirtyRef.current && metaRef.current.id && canvasRef.current && !saving) {
        saveCurrent({ silent: true })
      }
    }, 25000)
    return () => clearInterval(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saving])

  useEffect(() => {
    const handler = (event) => {
      if (dirtyRef.current) {
        event.preventDefault()
        event.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [])

  useKeyboardShortcuts({
    onUndo: undo,
    onRedo: redo,
    onDelete: deleteSelected,
    onDuplicate: duplicateSelected,
    onSave: () => saveCurrent(),
    onEscape: () => {
      if (drawing) {
        disableDrawing(canvasRef.current)
        setDrawing(false)
      }
      canvasRef.current?.discardActiveObject?.()
      canvasRef.current?.requestRenderAll?.()
      setSelection(null)
    },
    onBrushMode: () => {
      if (!drawing) toggleDrawing()
    },
    onSelectMode: () => {
      if (drawing) {
        disableDrawing(canvasRef.current)
        setDrawing(false)
      }
    },
  })

  const leftSidebarProps = {
    tab: leftTab,
    onTabChange: setLeftTab,
    photosProps: {
      assets: assetList,
      slotCount: doc?.slots?.length || 0,
      filledCount: doc?.slots?.filter((slot) => slot.assetId).length || 0,
      selectedSlot,
      onFiles: handleFiles,
      onAssign: assignAsset,
      onWebcam: () => setActiveModal('webcam'),
      loading: filesLoading,
    },
    layoutProps: {
      layoutId: doc?.layoutId,
      layoutOptions: doc?.layoutOptions,
      onChangeLayout: (layoutId) => changeLayoutRequest(layoutId),
      onApplyCustom: (rows, cols) => changeLayoutRequest('custom', { rows, cols }),
      slotCount: doc?.slots?.length || 0,
    },
    frameProps: {
      slot: selectedSlot,
      frameDefaults: layout.defaults,
      onApply: applyFrame,
      onStart: recordAction,
    },
    filtersProps: {
      slot: selectedSlot,
      slotCount: doc?.slots?.length || 0,
      onPreset: applyPreset,
      onAdjust: updateAdjust,
      onReset: resetAdjust,
      onStart: recordAction,
    },
    stickersProps: {
      onAdd: addSticker,
      selectedSticker,
      onRecolor: recolorSticker,
    },
    textProps: { onAdd: addText },
    backgroundProps: {
      background: doc?.background,
      onApply: applyBackground,
      onUpload: uploadBackground,
      uploading: bgUploading,
    },
    drawProps: {
      drawing,
      onToggle: toggleDrawing,
      color: drawColor,
      width: drawWidth,
      onColor: setDrawColor,
      onWidth: setDrawWidth,
      onClear: clearDrawings,
      strokes,
    },
  }

  const rightSidebarProps = {
    selection,
    slot: selectedSlot,
    selectedCount:
      selection?.type === 'multiple' ? selection.objects.length : selection ? 1 : 0,
    onOpenPanel: (tab) => {
      setLeftTab(tab)
      setMobilePanel('left')
    },
    onFrameChange: (patch) => applyFrame(patch, false),
    onFrameStart: recordAction,
    onPhotoChange: (patch) => updatePhoto(patch, false),
    onPhotoStart: recordAction,
    onResetCrop: resetCrop,
    onAdjust: (key, value) => updateAdjust(key, value, false),
    onAdjustStart: recordAction,
    onResetAdjust: () => resetAdjust(false),
    onCrop: openCrop,
    onReplacePhoto: openReplace,
    onTextChange: updateText,
    onTextStart: recordAction,
    onOrder: handleOrder,
    onDuplicate: duplicateSelected,
    onDelete: deleteSelected,
    onStickerRecolor: recolorSticker,
    onStickerChange: updateSticker,
    onStickerStart: recordAction,
    onDrawingChange: updateDrawing,
  }

  const zipAssets = (() => {
    if (!doc) return {}
    const result = {}
    collectAssetIds(doc).forEach((assetId) => {
      const asset = assetsRef.current.get(assetId)
      if (asset) {
        result[assetId] = {
          id: asset.id,
          dataURL: asset.dataURL,
          width: asset.width,
          height: asset.height,
          name: asset.name,
        }
      }
    })
    return result
  })()

  return (
    <div className="flex h-[calc(100dvh-4rem)] flex-col bg-cream">
      <EditorTopBar
        name={meta.name}
        onNameChange={(value) => {
          setMetaBoth({ name: value })
          markDirty()
        }}
        dirty={dirty}
        saving={saving}
        canUndo={historyState.undo > 0}
        canRedo={historyState.redo > 0}
        onUndo={undo}
        onRedo={redo}
        onSave={() => saveCurrent()}
        onPreview={() => setActiveModal('preview')}
        onExport={() => setActiveModal('export')}
        onShare={() => setActiveModal('share')}
        onCompare={openCompare}
        onReset={requestReset}
        layoutName={layout.name}
      />

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-[304px] shrink-0 border-r border-beige/70 bg-warmwhite lg:block">
          <LeftSidebar {...leftSidebarProps} />
        </aside>

        <main className="relative flex min-h-0 min-w-0 flex-1 flex-col">
          <CanvasStage
            board={board}
            onCanvasReady={setCanvas}
            onDropFiles={handleFiles}
            className="pb-[74px] lg:pb-4"
          >
            {status === 'loading' ? (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-cream/85">
                <Spinner label="Opening the studio…" />
              </div>
            ) : null}
            {filesLoading ? (
              <div className="absolute inset-x-0 bottom-3 z-30 mx-auto w-fit rounded-full bg-dark/80 px-4 py-2 text-xs text-warmwhite">
                Preparing photos…
              </div>
            ) : null}
          </CanvasStage>
          <div className="hidden items-center justify-between border-t border-beige/60 bg-warmwhite/80 px-4 py-1.5 text-[10px] text-brown/60 lg:flex">
            <span>{layout.name} · {board.w} × {board.h} px</span>
            <span>Ctrl+Z undo · Ctrl+S save · Delete removes selection · B draw</span>
          </div>
        </main>

        <aside className="hidden w-[292px] shrink-0 border-l border-beige/70 bg-warmwhite lg:block">
          <RightSidebar {...rightSidebarProps} />
        </aside>
      </div>

      <MobileDock
        onOpenPanel={(tab) => {
          setLeftTab(tab)
          setMobilePanel('left')
        }}
        onOpenSettings={() => setMobilePanel('right')}
        onAddText={() => addText()}
        onExport={() => setActiveModal('export')}
        activePanel={mobilePanel === 'left' ? leftTab : null}
        drawing={drawing}
      />

      <Drawer
        open={mobilePanel === 'left'}
        onClose={() => setMobilePanel(null)}
        title="Create"
        widthClass="w-[min(94vw,392px)]"
      >
        <LeftSidebar {...leftSidebarProps} />
      </Drawer>
      <Drawer
        open={mobilePanel === 'right'}
        onClose={() => setMobilePanel(null)}
        title="Settings"
        side="right"
        widthClass="w-[min(94vw,360px)]"
      >
        <RightSidebar {...rightSidebarProps} />
      </Drawer>

      <input
        ref={replaceInputRef}
        type="file"
        accept={ACCEPT_STRING}
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) handleReplaceFile(file)
        }}
      />

      <WebcamModal
        open={activeModal === 'webcam'}
        onClose={() => setActiveModal(null)}
        onCapture={handleCaptures}
      />
      <ExportModal
        open={activeModal === 'export'}
        onClose={() => setActiveModal(null)}
        canvas={canvas}
        name={meta.name}
        doc={doc}
        assets={zipAssets}
      />
      <PreviewModal
        open={activeModal === 'preview'}
        onClose={() => setActiveModal(null)}
        canvas={canvas}
        name={meta.name}
      />
      <ShareModal
        open={activeModal === 'share'}
        onClose={() => setActiveModal(null)}
        templateId={meta.templateId}
      />
      <BeforeAfterModal
        open={activeModal === 'compare'}
        onClose={() => setActiveModal(null)}
        before={compareData.before}
        after={compareData.after}
        loading={compareData.loading}
        error={compareData.error}
        aspect={`${board.w} / ${board.h}`}
        name={meta.name}
      />
      <CropModal
        open={activeModal === 'crop'}
        onClose={() => setActiveModal(null)}
        slot={selectedSlot}
        asset={assetOfSlot}
        aspect={`${Math.max(
          0.2,
          selectedSlot
            ? (selectedSlot.geometry.w - selectedSlot.frame.pad * 2) /
                Math.max(
                  1,
                  selectedSlot.geometry.h - selectedSlot.frame.pad * 2 - selectedSlot.frame.cap,
                )
            : 1,
        )} / 1`}
        onApply={applyCrop}
      />

      <ConfirmDialog
        open={activeModal === 'layout'}
        onClose={() => {
          setActiveModal(null)
          setPendingLayout(null)
        }}
        onConfirm={confirmLayout}
        title="Change layout?"
        description="You have photos on the board. Your photos will be carried over in order, but some frames may become empty and freehand decorations stay where they are. You can undo this change."
        confirmLabel="Change layout"
      />
      <ConfirmDialog
        open={activeModal === 'reset'}
        onClose={() => {
          setActiveModal(null)
          setResetMode(null)
        }}
        onConfirm={confirmReset}
        title={resetMode === 'clear' ? 'Start over?' : 'Reset project?'}
        description={
          resetMode === 'clear'
            ? 'This clears every photo, frame change and decoration and starts a fresh four-photo strip. You can undo this.'
            : 'This resets the current layout, photos and decorations to a clean board. You can undo this.'
        }
        confirmLabel={resetMode === 'clear' ? 'Start over' : 'Reset project'}
        tone="danger"
      />
    </div>
  )
}
