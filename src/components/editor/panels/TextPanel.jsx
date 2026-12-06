import { Type } from 'lucide-react'

const STYLES = [
  {
    id: 'handwritten',
    title: 'Handwritten caption',
    sample: 'little moments',
    fontFamily: 'Caveat',
    fontSize: 54,
    fill: '#292521',
    className: 'font-hand',
    textRole: 'caption',
    text: 'little moments',
  },
  {
    id: 'classic',
    title: 'Classic heading',
    sample: 'Golden days',
    fontFamily: 'Playfair Display',
    fontSize: 44,
    fill: '#292521',
    className: 'font-serif',
    textRole: 'heading',
    text: 'Golden days',
  },
  {
    id: 'script',
    title: 'Script label',
    sample: 'with love',
    fontFamily: 'Dancing Script',
    fontSize: 58,
    fill: '#795C4B',
    className: 'font-script',
    textRole: 'label',
    text: 'with love',
  },
  {
    id: 'clean',
    title: 'Clean label',
    sample: 'SUMMER 2026',
    fontFamily: 'Inter',
    fontSize: 26,
    fill: '#292521',
    className: 'font-sans tracking-[0.2em] text-sm',
    textRole: 'label',
    text: 'SUMMER 2026',
    charSpacing: 220,
  },
]

export default function TextPanel({ onAdd }) {
  return (
    <div className="space-y-4">
      <p className="flex items-center gap-1.5 text-xs text-brown">
        <Type className="h-3.5 w-3.5" /> Click a style to add text to your board.
      </p>
      <div className="space-y-2">
        {STYLES.map((style) => (
          <button
            key={style.id}
            type="button"
            onClick={() =>
              onAdd?.({
                text: style.text,
                fontFamily: style.fontFamily,
                fontSize: style.fontSize,
                fill: style.fill,
                textRole: style.textRole,
                charSpacing: style.charSpacing || 0,
              })
            }
            className="flex w-full flex-col items-start rounded-xl border border-beige bg-warmwhite px-4 py-3 text-left transition hover:border-brown/40 hover:shadow-card"
          >
            <span className={`${style.className} text-dark`} style={{ color: style.fill }}>
              {style.sample}
            </span>
            <span className="mt-1 text-[11px] font-medium uppercase tracking-wide text-brown/60">
              {style.title}
            </span>
          </button>
        ))}
      </div>
      <p className="text-[11px] leading-relaxed text-brown/70">
        Double-click any text on the canvas to edit it. Font, size and colour can be fine-tuned in
        the settings panel on the right.
      </p>
    </div>
  )
}
