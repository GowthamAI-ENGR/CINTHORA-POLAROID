export const SOLID_COLORS = [
  '#F7F1E8',
  '#FFFDF9',
  '#EBCFD0',
  '#E7DACA',
  '#F3DDDE',
  '#D9E2D5',
  '#292521',
  '#795C4B',
  '#C9B7A6',
  '#A8BFB0',
  '#CBB6C9',
  '#E9D8B8',
]

export const GRADIENTS = [
  { id: 'blush', from: '#F7F1E8', to: '#EBCFD0', angle: 135 },
  { id: 'sunset', from: '#F3DDDE', to: '#E7DACA', angle: 120 },
  { id: 'sage', from: '#FFFDF9', to: '#D9E2D5', angle: 160 },
  { id: 'cocoa', from: '#E7DACA', to: '#795C4B', angle: 140 },
  { id: 'lavender', from: '#FFFDF9', to: '#CBB6C9', angle: 100 },
  { id: 'dawn', from: '#F7F1E8', to: '#C9B7A6', angle: 90 },
]

export const PATTERNS = [
  { id: 'dots', name: 'Dots' },
  { id: 'grid', name: 'Grid' },
  { id: 'stripes', name: 'Stripes' },
  { id: 'diagonal', name: 'Diagonal' },
  { id: 'checker', name: 'Checker' },
  { id: 'confetti', name: 'Confetti' },
]

export const TEXTURES = [
  { id: 'paper', name: 'Paper', color: '#F7F1E8' },
  { id: 'linen', name: 'Linen', color: '#FFFDF9' },
  { id: 'kraft', name: 'Kraft', color: '#E7DACA' },
  { id: 'rose', name: 'Rose Paper', color: '#F3DDDE' },
]

function escapeAttr(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;')
}

function gradientCoords(angle) {
  const rad = ((Number(angle) || 0) - 90) * (Math.PI / 180)
  const cx = 0.5
  const cy = 0.5
  const r = 0.5
  return {
    x1: cx - Math.cos(rad) * r,
    y1: cy - Math.sin(rad) * r,
    x2: cx + Math.cos(rad) * r,
    y2: cy + Math.sin(rad) * r,
  }
}

function patternMarkup(patternId, color) {
  switch (patternId) {
    case 'grid':
      return `<defs><pattern id="pt" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="${color}" stroke-width="1.4"/></pattern></defs>`
    case 'stripes':
      return `<defs><pattern id="pt" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(0)"><rect width="14" height="28" fill="${color}"/></pattern></defs>`
    case 'diagonal':
      return `<defs><pattern id="pt" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="26" fill="${color}"/></pattern></defs>`
    case 'checker':
      return `<defs><pattern id="pt" width="52" height="52" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="${color}"/><rect x="26" y="26" width="26" height="26" fill="${color}"/></pattern></defs>`
    case 'confetti':
      return `<defs><pattern id="pt" width="90" height="90" patternUnits="userSpaceOnUse"><circle cx="12" cy="18" r="3" fill="${color}" opacity="0.7"/><rect x="52" y="10" width="7" height="7" rx="1.5" fill="${color}" opacity="0.55" transform="rotate(18 55 13)"/><circle cx="74" cy="60" r="2.4" fill="${color}" opacity="0.6"/><rect x="20" y="64" width="6" height="6" rx="1.4" fill="${color}" opacity="0.5" transform="rotate(-22 23 67)"/><path d="M40 40l3 6-6-3 6-3z" fill="${color}" opacity="0.5"/></pattern></defs>`
    case 'dots':
    default:
      return `<defs><pattern id="pt" width="34" height="34" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="2.6" fill="${color}" opacity="0.7"/><circle cx="25" cy="25" r="2.6" fill="${color}" opacity="0.45"/></pattern></defs>`
  }
}

function textureMarkup(textureId) {
  const filters = {
    paper: `<filter id="tx"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="0.10"/></feComponentTransfer></filter>`,
    linen: `<filter id="tx"><feTurbulence type="fractalNoise" baseFrequency="0.6 0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="0.12"/></feComponentTransfer></filter>`,
    kraft: `<filter id="tx"><feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="4" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="0.16"/></feComponentTransfer></filter>`,
    rose: `<filter id="tx"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="0.08"/></feComponentTransfer></filter>`,
  }
  return `<defs>${filters[textureId] || filters.paper}</defs><rect width="100%" height="100%" filter="url(#tx)" opacity="0.9"/>`
}

export function backgroundToDataURL(background, board) {
  if (!background || background.type === 'custom') return null
  const w = Math.round(board?.w || 800)
  const h = Math.round(board?.h || 800)
  const head = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`

  if (background.type === 'gradient') {
    const g = background.gradient || { from: '#F7F1E8', to: '#EBCFD0', angle: 135 }
    const c = gradientCoords(g.angle)
    const svg = `${head}<defs><linearGradient id="g" x1="${c.x1}" y1="${c.y1}" x2="${c.x2}" y2="${c.y2}"><stop offset="0" stop-color="${escapeAttr(g.from)}"/><stop offset="1" stop-color="${escapeAttr(g.to)}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  }

  if (background.type === 'pattern') {
    const base = background.color || '#F7F1E8'
    const ink = background.ink || '#795C4B'
    const svg = `${head}${patternMarkup(background.pattern, ink)}<rect width="100%" height="100%" fill="${escapeAttr(base)}"/><rect width="100%" height="100%" fill="url(#pt)"/></svg>`
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  }

  if (background.type === 'texture') {
    const base = background.color || '#F7F1E8'
    const svg = `${head}${textureMarkup(background.texture)}<rect width="100%" height="100%" fill="${escapeAttr(base)}"/><rect width="100%" height="100%" fill="transparent"/></svg>`
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  }

  const color = background.color || '#F7F1E8'
  const svg = `${head}<rect width="100%" height="100%" fill="${escapeAttr(color)}"/></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export function backgroundCss(background) {
  if (!background) return '#F7F1E8'
  if (background.type === 'gradient') {
    const g = background.gradient || { from: '#F7F1E8', to: '#EBCFD0', angle: 135 }
    return `linear-gradient(${g.angle}deg, ${g.from}, ${g.to})`
  }
  if (background.type === 'pattern' || background.type === 'texture' || background.type === 'custom') {
    const url = backgroundToDataURL(background, { w: 400, h: 400 })
    if (url) return `url("${url}") center / 220px 220px repeat`
    return background.color || '#F7F1E8'
  }
  return background.color || '#F7F1E8'
}

export const BACKGROUND_PRESETS = [
  ...SOLID_COLORS.map((color) => ({ key: `solid-${color}`, type: 'solid', color, label: color })),
  ...GRADIENTS.map((g) => ({ key: `gradient-${g.id}`, type: 'gradient', gradient: g, label: g.id })),
  ...PATTERNS.map((p) => ({
    key: `pattern-${p.id}`,
    type: 'pattern',
    pattern: p.id,
    color: '#FFFDF9',
    ink: '#D8B7B9',
    label: p.name,
  })),
  ...TEXTURES.map((t) => ({
    key: `texture-${t.id}`,
    type: 'texture',
    texture: t.id,
    color: t.color,
    label: t.name,
  })),
]
