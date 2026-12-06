import { uid, clamp } from './utils'

const BOARD_PAD = 40

function slotHeight(w, pad, cap) {
  const photo = w - pad * 2
  return { photo, height: pad + photo + cap }
}

function makeSlot(x, y, w, pad, cap) {
  const { height } = slotHeight(w, pad, cap)
  return { x, y, w, h: height }
}

function frameDefaults(pad, cap, radius, frameColor = '#FFFDF9') {
  return { pad, cap, radius, frameColor, shadow: true }
}

function stripLayout(count, orientation) {
  const slotW = 480
  const pad = 26
  const cap = 64
  const radius = 6
  const gap = 26
  const { height: slotH } = slotHeight(slotW, pad, cap)
  const slots = []
  let board
  if (orientation === 'horizontal') {
    board = { w: BOARD_PAD * 2 + count * slotW + (count - 1) * gap, h: BOARD_PAD * 2 + slotH }
    for (let i = 0; i < count; i += 1) {
      slots.push(makeSlot(BOARD_PAD + i * (slotW + gap), BOARD_PAD, slotW, pad, cap))
    }
  } else {
    board = { w: BOARD_PAD * 2 + slotW, h: BOARD_PAD * 2 + count * slotH + (count - 1) * gap }
    for (let i = 0; i < count; i += 1) {
      slots.push(makeSlot(BOARD_PAD, BOARD_PAD + i * (slotH + gap), slotW, pad, cap))
    }
  }
  const suffix = orientation === 'horizontal' ? 'horizontal' : 'strip'
  return {
    id: `${suffix}-${count}`,
    name: `${count}-Photo ${orientation === 'horizontal' ? 'Horizontal' : 'Strip'}`,
    category: 'Polaroid Strips',
    orientation,
    board,
    slots,
    defaults: frameDefaults(pad, cap, radius),
  }
}

function gridLayout(id, name, rows, cols, opts) {
  const { slotW, pad, cap, radius, gap, boardPad, borderless = false } = opts
  const { height: slotH } = slotHeight(slotW, pad, cap)
  const board = {
    w: boardPad * 2 + cols * slotW + (cols - 1) * gap,
    h: boardPad * 2 + rows * slotH + (rows - 1) * gap,
  }
  const slots = []
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      slots.push(
        makeSlot(boardPad + c * (slotW + gap), boardPad + r * (slotH + gap), slotW, pad, cap),
      )
    }
  }
  return {
    id,
    name,
    category: borderless ? 'Collage' : 'Grids',
    orientation: 'grid',
    board,
    slots,
    defaults: frameDefaults(pad, cap, radius, borderless ? '#FFFDF9' : '#FFFDF9'),
    borderless,
    grid: { rows, cols },
  }
}

const single = (() => {
  const slotW = 520
  const pad = 30
  const cap = 96
  const radius = 10
  const { height: slotH } = slotHeight(slotW, pad, cap)
  return {
    id: 'single',
    name: 'Single Polaroid',
    category: 'Polaroid Strips',
    orientation: 'single',
    board: { w: slotW + BOARD_PAD * 2, h: slotH + BOARD_PAD * 2 },
    slots: [makeSlot(BOARD_PAD, BOARD_PAD, slotW, pad, cap)],
    defaults: frameDefaults(pad, cap, radius),
  }
})()

const freestyle = (() => {
  const board = { w: 900, h: 1100 }
  const slotW = 560
  const pad = 30
  const cap = 90
  return {
    id: 'freestyle',
    name: 'Freestyle Scrapbook',
    category: 'Freestyle',
    orientation: 'free',
    board,
    slots: [makeSlot((board.w - slotW) / 2, 210, slotW, pad, cap)],
    defaults: frameDefaults(pad, cap, 12),
  }
})()

export const LAYOUTS = [
  single,
  stripLayout(2, 'vertical'),
  stripLayout(3, 'vertical'),
  stripLayout(4, 'vertical'),
  stripLayout(5, 'vertical'),
  stripLayout(6, 'vertical'),
  stripLayout(8, 'vertical'),
  stripLayout(3, 'horizontal'),
  gridLayout('grid-2x2', '2x2 Grid', 2, 2, {
    slotW: 330,
    pad: 18,
    cap: 46,
    radius: 8,
    gap: 24,
    boardPad: 44,
  }),
  gridLayout('grid-3x3', '3x3 Grid', 3, 3, {
    slotW: 236,
    pad: 14,
    cap: 34,
    radius: 6,
    gap: 18,
    boardPad: 36,
  }),
  gridLayout('collage-9', '9-Photo Collage', 3, 3, {
    slotW: 248,
    pad: 6,
    cap: 0,
    radius: 4,
    gap: 12,
    boardPad: 28,
    borderless: true,
  }),
  freestyle,
]

export function makeCustomGrid(rows = 2, cols = 2) {
  const r = clamp(Number(rows) || 2, 1, 4)
  const c = clamp(Number(cols) || 2, 1, 4)
  const layout = gridLayout(`custom-${r}x${c}`, `Custom ${r}x${c}`, r, c, {
    slotW: 240,
    pad: 8,
    cap: 0,
    radius: 4,
    gap: 12,
    boardPad: 28,
    borderless: true,
  })
  return { ...layout, id: 'custom', custom: { rows: r, cols: c } }
}

export function getLayout(id, options = {}) {
  if (id === 'custom') return makeCustomGrid(options.rows, options.cols)
  return LAYOUTS.find((l) => l.id === id) || LAYOUTS[0]
}

export function layoutCategoryGroups() {
  const groups = new Map()
  for (const layout of LAYOUTS) {
    if (!groups.has(layout.category)) groups.set(layout.category, [])
    groups.get(layout.category).push(layout)
  }
  return Array.from(groups.entries()).map(([title, items]) => ({ title, items }))
}

export function slotPhotoWindow(slot, frame) {
  const pad = frame?.pad ?? 26
  const cap = frame?.cap ?? 64
  return {
    x: pad,
    y: pad,
    w: Math.max(20, slot.w - pad * 2),
    h: Math.max(20, slot.h - pad * 2 - cap),
  }
}

export function createSlotState(geometry, defaults, index = 0) {
  const frame = {
    color: defaults.frameColor,
    pad: defaults.pad,
    cap: defaults.cap,
    radius: defaults.radius,
    shadow: defaults.shadow !== false,
  }
  return {
    id: uid('slot'),
    index,
    assetId: null,
    geometry: { ...geometry },
    transform: {
      cx: geometry.x + geometry.w / 2,
      cy: geometry.y + geometry.h / 2,
      angle: 0,
      scaleX: 1,
      scaleY: 1,
    },
    frame,
    photo: {
      zoom: 1,
      panX: 0.5,
      panY: 0.5,
      flipX: false,
      flipY: false,
      adjust: null,
      preset: 'original',
    },
  }
}

export function createDoc(layoutId, options = {}) {
  const layout = getLayout(layoutId, options)
  return {
    version: 1,
    layoutId: layout.id,
    layoutOptions: layout.custom ? { ...layout.custom } : null,
    board: { ...layout.board },
    background: {
      type: 'solid',
      color: '#F7F1E8',
      gradient: { from: '#F7F1E8', to: '#EBCFD0', angle: 135 },
      pattern: 'dots',
      assetId: null,
    },
    slots: layout.slots.map((geometry, index) => createSlotState(geometry, layout.defaults, index)),
    freeform: [],
  }
}
