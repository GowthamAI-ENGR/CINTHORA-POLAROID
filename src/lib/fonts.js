export const FONTS = [
  { id: 'Playfair Display', label: 'Playfair Display', kind: 'serif' },
  { id: 'Cormorant Garamond', label: 'Cormorant Garamond', kind: 'serif' },
  { id: 'Caveat', label: 'Caveat', kind: 'handwriting' },
  { id: 'Dancing Script', label: 'Dancing Script', kind: 'script' },
  { id: 'Inter', label: 'Inter', kind: 'sans' },
  { id: 'Georgia', label: 'Georgia', kind: 'serif' },
  { id: 'Times New Roman', label: 'Times', kind: 'serif' },
  { id: 'Courier New', label: 'Courier', kind: 'mono' },
  { id: 'Arial', label: 'Arial', kind: 'sans' },
]

export const DEFAULT_FONT = 'Caveat'

export const FONT_STACKS = {
  serif: '"Playfair Display", Georgia, serif',
  display: '"Cormorant Garamond", Georgia, serif',
  hand: 'Caveat, cursive',
  script: '"Dancing Script", cursive',
  sans: 'Inter, system-ui, sans-serif',
}

export async function ensureFontsLoaded() {
  if (typeof document === 'undefined' || !document.fonts) return
  try {
    await document.fonts.ready
  } catch {
    // ignore
  }
}
