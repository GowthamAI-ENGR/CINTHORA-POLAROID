function svgWrap(w, h, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`
}

const STAR_PATH =
  'M60 12l12.1 25.2 27.8 3.9-20.1 19.6 4.8 27.7L60 75.3 35.4 88.4l4.8-27.7-20.1-19.6 27.8-3.9z'
const HEART_PATH =
  'M60 102C32 82 14 60 18 39 22 19 46 13 60 33 74 13 98 19 102 39 106 60 88 82 60 102Z'

export const STICKERS = [
  {
    id: 'heart-classic',
    name: 'Classic Heart',
    category: 'Hearts',
    w: 120,
    h: 120,
    body: `<path d="${HEART_PATH}" fill="{COLOR}"/><path d="M38 38c-6 5-8 13-6 21" stroke="#FFFFFF" stroke-width="4" fill="none" opacity="0.55" stroke-linecap="round"/>`,
  },
  {
    id: 'heart-outline',
    name: 'Double Heart',
    category: 'Hearts',
    w: 120,
    h: 120,
    body: `<path d="${HEART_PATH}" fill="none" stroke="{COLOR}" stroke-width="7" stroke-linejoin="round"/><path d="M60 82C44 69 34 56 37 44 40 32 53 30 60 42 67 30 80 32 83 44 86 56 76 69 60 82Z" fill="{ACCENT}"/>`,
  },
  {
    id: 'flower-daisy',
    name: 'Daisy',
    category: 'Flowers',
    w: 120,
    h: 120,
    body: `<g fill="{COLOR}"><ellipse cx="60" cy="34" rx="13" ry="22"/><ellipse cx="60" cy="34" rx="13" ry="22" transform="rotate(60 60 62)"/><ellipse cx="60" cy="34" rx="13" ry="22" transform="rotate(120 60 62)"/><ellipse cx="60" cy="34" rx="13" ry="22" transform="rotate(180 60 62)"/><ellipse cx="60" cy="34" rx="13" ry="22" transform="rotate(240 60 62)"/><ellipse cx="60" cy="34" rx="13" ry="22" transform="rotate(300 60 62)"/></g><circle cx="60" cy="62" r="13" fill="{ACCENT}"/>`,
  },
  {
    id: 'flower-tulip',
    name: 'Tulip',
    category: 'Flowers',
    w: 120,
    h: 120,
    body: `<path d="M60 96V58" stroke="{ACCENT}" stroke-width="4" stroke-linecap="round"/><path d="M60 74c-12 0-18-8-18-16" stroke="{ACCENT}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M42 30c8-10 30-10 36 0 0 20-12 38-18 38S42 50 42 30Z" fill="{COLOR}"/><path d="M60 58c-4-12-4-22 0-28 4 6 4 16 0 28Z" fill="{ACCENT}" opacity="0.55"/>`,
  },
  {
    id: 'star-classic',
    name: 'Star',
    category: 'Stars',
    w: 120,
    h: 120,
    body: `<path d="${STAR_PATH}" fill="{COLOR}" stroke="{ACCENT}" stroke-width="2" stroke-linejoin="round"/>`,
  },
  {
    id: 'star-sparkle',
    name: 'Sparkle Star',
    category: 'Stars',
    w: 120,
    h: 120,
    body: `<path d="M60 8C66 38 82 54 112 60 82 66 66 82 60 112 54 82 38 66 8 60 38 54 54 38 60 8Z" fill="{COLOR}"/><circle cx="94" cy="26" r="6" fill="{ACCENT}"/>`,
  },
  {
    id: 'bow-pink',
    name: 'Ribbon Bow',
    category: 'Bows',
    w: 120,
    h: 120,
    body: `<path d="M60 60C34 34 16 44 20 66 23 84 46 80 60 60Z" fill="{COLOR}"/><path d="M60 60C86 34 104 44 100 66 97 84 74 80 60 60Z" fill="{COLOR}"/><path d="M52 70 44 104l16-10 16 10-8-34" fill="{COLOR}" opacity="0.85"/><circle cx="60" cy="62" r="10" fill="{ACCENT}"/>`,
  },
  {
    id: 'bow-outline',
    name: 'Dainty Bow',
    category: 'Bows',
    w: 120,
    h: 120,
    body: `<path d="M58 60C36 40 20 48 24 66 27 80 46 78 58 62" fill="none" stroke="{COLOR}" stroke-width="6" stroke-linejoin="round"/><path d="M62 60C84 40 100 48 96 66 93 80 74 78 62 62" fill="none" stroke="{COLOR}" stroke-width="6" stroke-linejoin="round"/><circle cx="60" cy="62" r="7" fill="{ACCENT}"/><path d="M54 68l-6 26 12-7 12 7-6-26" fill="none" stroke="{COLOR}" stroke-width="5" stroke-linejoin="round"/>`,
  },
  {
    id: 'butterfly',
    name: 'Butterfly',
    category: 'Butterflies',
    w: 120,
    h: 120,
    body: `<g fill="{COLOR}"><path d="M60 58C40 20 12 24 18 48 22 66 44 68 60 60Z"/><path d="M60 58C80 20 108 24 102 48 98 66 76 68 60 60Z"/><path d="M60 62C44 90 22 96 26 108 30 118 50 104 60 78Z" opacity="0.85"/><path d="M60 62C76 90 98 96 94 108 90 118 70 104 60 78Z" opacity="0.85"/></g><rect x="58" y="44" width="4" height="48" rx="2" fill="{ACCENT}"/><path d="M60 44 50 30M60 44 70 30" stroke="{ACCENT}" stroke-width="3" stroke-linecap="round"/>`,
  },
  {
    id: 'butterfly-outline',
    name: 'Flutter',
    category: 'Butterflies',
    w: 120,
    h: 120,
    body: `<path d="M60 58C40 22 16 26 22 48 26 64 46 66 60 60M60 58C80 22 104 26 98 48 94 64 74 66 60 60" fill="none" stroke="{COLOR}" stroke-width="5" stroke-linejoin="round"/><path d="M60 62C46 88 28 94 32 105 36 114 52 102 60 80M60 62C74 88 92 94 88 105 84 114 68 102 60 80" fill="none" stroke="{COLOR}" stroke-width="5" stroke-linejoin="round"/><path d="M60 44v46" stroke="{ACCENT}" stroke-width="4" stroke-linecap="round"/>`,
  },
  {
    id: 'smiley-happy',
    name: 'Happy Face',
    category: 'Smiley faces',
    w: 120,
    h: 120,
    body: `<circle cx="60" cy="60" r="48" fill="{COLOR}"/><circle cx="44" cy="52" r="5" fill="{ACCENT}"/><circle cx="76" cy="52" r="5" fill="{ACCENT}"/><path d="M38 74q22 18 44 0" stroke="{ACCENT}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  },
  {
    id: 'smiley-wink',
    name: 'Wink',
    category: 'Smiley faces',
    w: 120,
    h: 120,
    body: `<circle cx="60" cy="60" r="48" fill="{COLOR}"/><circle cx="44" cy="52" r="5" fill="{ACCENT}"/><path d="M68 52q8-7 16 0" stroke="{ACCENT}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M40 74q20 16 40 0" stroke="{ACCENT}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  },
  {
    id: 'camera-retro',
    name: 'Retro Camera',
    category: 'Camera',
    w: 120,
    h: 120,
    body: `<rect x="12" y="36" width="96" height="62" rx="12" fill="{COLOR}"/><rect x="40" y="24" width="30" height="16" rx="5" fill="{ACCENT}"/><circle cx="60" cy="67" r="23" fill="#FFFDF9"/><circle cx="60" cy="67" r="14" fill="{ACCENT}"/><circle cx="60" cy="67" r="6" fill="#FFFDF9" opacity="0.75"/><circle cx="94" cy="48" r="5" fill="#FFFDF9"/>`,
  },
  {
    id: 'camera-instant',
    name: 'Instant Camera',
    category: 'Camera',
    w: 120,
    h: 120,
    body: `<rect x="16" y="28" width="88" height="72" rx="10" fill="{COLOR}"/><rect x="27" y="40" width="66" height="30" rx="4" fill="#FFFDF9"/><circle cx="82" cy="55" r="8" fill="{ACCENT}"/><rect x="27" y="78" width="32" height="8" rx="4" fill="{ACCENT}" opacity="0.7"/><rect x="16" y="24" width="20" height="10" rx="4" fill="{ACCENT}"/>`,
  },
  {
    id: 'film-strip',
    name: 'Film Strip',
    category: 'Film rolls',
    w: 120,
    h: 120,
    body: `<rect x="8" y="38" width="104" height="48" rx="5" fill="{ACCENT}"/><rect x="16" y="46" width="88" height="32" fill="#F7F1E8"/><g fill="#F7F1E8"><rect x="10" y="40" width="6" height="5" rx="1"/><rect x="22" y="40" width="6" height="5" rx="1"/><rect x="34" y="40" width="6" height="5" rx="1"/><rect x="46" y="40" width="6" height="5" rx="1"/><rect x="58" y="40" width="6" height="5" rx="1"/><rect x="70" y="40" width="6" height="5" rx="1"/><rect x="82" y="40" width="6" height="5" rx="1"/><rect x="94" y="40" width="6" height="5" rx="1"/><rect x="10" y="80" width="6" height="5" rx="1"/><rect x="22" y="80" width="6" height="5" rx="1"/><rect x="34" y="80" width="6" height="5" rx="1"/><rect x="46" y="80" width="6" height="5" rx="1"/><rect x="58" y="80" width="6" height="5" rx="1"/><rect x="70" y="80" width="6" height="5" rx="1"/><rect x="82" y="80" width="6" height="5" rx="1"/><rect x="94" y="80" width="6" height="5" rx="1"/></g><rect x="46" y="50" width="28" height="24" rx="3" fill="{COLOR}" opacity="0.6"/>`,
  },
  {
    id: 'film-roll',
    name: 'Film Roll',
    category: 'Film rolls',
    w: 120,
    h: 120,
    body: `<circle cx="60" cy="60" r="46" fill="{ACCENT}"/><circle cx="60" cy="60" r="30" fill="#F7F1E8"/><circle cx="60" cy="60" r="10" fill="{COLOR}"/><g fill="{ACCENT}"><rect x="56" y="16" width="8" height="14" rx="2"/><rect x="56" y="90" width="8" height="14" rx="2"/><rect x="16" y="56" width="14" height="8" rx="2"/><rect x="90" y="56" width="14" height="8" rx="2"/><rect x="28" y="28" width="12" height="12" rx="3" transform="rotate(45 34 34)"/><rect x="80" y="80" width="12" height="12" rx="3" transform="rotate(45 86 86)"/><rect x="80" y="28" width="12" height="12" rx="3" transform="rotate(-45 86 34)"/><rect x="28" y="80" width="12" height="12" rx="3" transform="rotate(-45 34 86)"/></g>`,
  },
  {
    id: 'sparkle-cluster',
    name: 'Sparkles',
    category: 'Sparkles',
    w: 120,
    h: 120,
    body: `<path d="M60 10C64 34 76 46 100 50 76 54 64 66 60 90 56 66 44 54 20 50 44 46 56 34 60 10Z" fill="{COLOR}"/><path d="M96 64C98 76 104 82 116 84 104 86 98 92 96 104 94 92 88 86 76 84 88 82 94 76 96 64Z" fill="{ACCENT}"/><circle cx="26" cy="90" r="5" fill="{ACCENT}"/><circle cx="92" cy="26" r="4" fill="{ACCENT}"/>`,
  },
  {
    id: 'sparkle-lines',
    name: 'Magic Lines',
    category: 'Sparkles',
    w: 120,
    h: 120,
    body: `<g stroke="{COLOR}" stroke-width="4" stroke-linecap="round"><path d="M60 18v18"/><path d="M60 84v18"/><path d="M18 60h18"/><path d="M84 60h18"/><path d="M32 32l12 12"/><path d="M76 76l12 12"/><path d="M88 32L76 44"/><path d="M44 76L32 88"/></g><circle cx="60" cy="60" r="12" fill="{ACCENT}"/>`,
  },
  {
    id: 'doodle-squiggle',
    name: 'Squiggle',
    category: 'Doodles',
    w: 140,
    h: 80,
    body: `<path d="M12 52q10-28 22 0t22 0q10-28 22 0t22 0q10-28 20 0" fill="none" stroke="{COLOR}" stroke-width="5" stroke-linecap="round"/>`,
  },
  {
    id: 'doodle-heart-arrow',
    name: 'Heart & Arrow',
    category: 'Doodles',
    w: 120,
    h: 120,
    body: `<path d="${HEART_PATH}" fill="none" stroke="{COLOR}" stroke-width="4" stroke-dasharray="7 6" stroke-linejoin="round"/><path d="M20 96 92 24" stroke="{ACCENT}" stroke-width="4" stroke-linecap="round"/><path d="M92 24l12-2-4 12z" fill="{ACCENT}"/>`,
  },
  {
    id: 'washi-stripes',
    name: 'Striped Tape',
    category: 'Washi tape',
    w: 220,
    h: 80,
    body: `<g transform="rotate(-8 110 40)"><rect x="12" y="22" width="196" height="40" rx="3" fill="{COLOR}" opacity="0.85"/><g fill="{ACCENT}" opacity="0.45"><rect x="22" y="22" width="8" height="40"/><rect x="42" y="22" width="8" height="40"/><rect x="62" y="22" width="8" height="40"/><rect x="82" y="22" width="8" height="40"/><rect x="102" y="22" width="8" height="40"/><rect x="122" y="22" width="8" height="40"/><rect x="142" y="22" width="8" height="40"/><rect x="162" y="22" width="8" height="40"/><rect x="182" y="22" width="8" height="40"/></g></g>`,
  },
  {
    id: 'washi-dots',
    name: 'Dotted Tape',
    category: 'Washi tape',
    w: 220,
    h: 80,
    body: `<g transform="rotate(6 110 40)"><rect x="12" y="22" width="196" height="40" rx="3" fill="{COLOR}" opacity="0.8"/><g fill="{ACCENT}" opacity="0.5"><circle cx="34" cy="42" r="5"/><circle cx="58" cy="42" r="5"/><circle cx="82" cy="42" r="5"/><circle cx="106" cy="42" r="5"/><circle cx="130" cy="42" r="5"/><circle cx="154" cy="42" r="5"/><circle cx="178" cy="42" r="5"/></g></g>`,
  },
  {
    id: 'stamp-post',
    name: 'Postage Stamp',
    category: 'Vintage stamps',
    w: 120,
    h: 120,
    body: `<rect x="18" y="18" width="84" height="84" fill="{COLOR}"/><rect x="18" y="18" width="84" height="84" fill="none" stroke="{ACCENT}" stroke-width="4" stroke-dasharray="3 5"/><circle cx="60" cy="54" r="18" fill="none" stroke="{ACCENT}" stroke-width="3"/><path d="M60 40l4.4 9.2 10.1 1.4-7.3 7.1 1.7 10.1L60 63l-8.9 4.8 1.7-10.1-7.3-7.1 10.1-1.4z" fill="{ACCENT}"/><text x="60" y="90" text-anchor="middle" font-family="Georgia, serif" font-size="12" font-weight="bold" fill="{ACCENT}">POST</text>`,
  },
  {
    id: 'stamp-postmark',
    name: 'Postmark',
    category: 'Vintage stamps',
    w: 120,
    h: 120,
    body: `<circle cx="60" cy="60" r="40" fill="none" stroke="{ACCENT}" stroke-width="3" stroke-dasharray="4 4"/><circle cx="60" cy="60" r="28" fill="none" stroke="{ACCENT}" stroke-width="2"/><text x="60" y="52" text-anchor="middle" font-family="Georgia, serif" font-size="13" font-weight="bold" fill="{ACCENT}">PARIS</text><text x="60" y="68" text-anchor="middle" font-family="Georgia, serif" font-size="9" fill="{ACCENT}">JUN 1987</text><path d="M28 100q30-10 64 0" fill="none" stroke="{ACCENT}" stroke-width="3" stroke-linecap="round"/>`,
  },
]

export const STICKER_CATEGORIES = Array.from(new Set(STICKERS.map((s) => s.category)))

export const STICKER_DEFAULT_COLOR = '#E07A8B'
export const STICKER_DEFAULT_ACCENT = '#795C4B'

export function getSticker(id) {
  return STICKERS.find((s) => s.id === id) || null
}

export function stickerSVG(sticker, color = STICKER_DEFAULT_COLOR, accent = STICKER_DEFAULT_ACCENT) {
  const body = sticker.body.replaceAll('{COLOR}', color).replaceAll('{ACCENT}', accent)
  return svgWrap(sticker.w, sticker.h, body)
}

export function stickerDataURL(sticker, color, accent) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(stickerSVG(sticker, color, accent))}`
}
