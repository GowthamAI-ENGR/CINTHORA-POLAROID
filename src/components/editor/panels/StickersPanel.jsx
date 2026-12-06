import { useState } from 'react'
import { Wand2 } from 'lucide-react'
import { STICKERS, STICKER_CATEGORIES, STICKER_DEFAULT_COLOR, STICKER_DEFAULT_ACCENT, stickerDataURL } from '../../../lib/stickers'
import { cn } from '../../../lib/utils'

const PALETTE = ['#E07A8B', '#C58AA0', '#D8B7B9', '#795C4B', '#292521', '#A8BFB0', '#C9B7A6', '#E9D8B8', '#8FA8C8']

export default function StickersPanel({ onAdd, selectedSticker, onRecolor }) {
  const [category, setCategory] = useState(STICKER_CATEGORIES[0])
  const color = selectedSticker?.stickerColor || STICKER_DEFAULT_COLOR
  const accent = selectedSticker?.stickerAccent || STICKER_DEFAULT_ACCENT

  return (
    <div className="space-y-4">
      <div className="scroll-thin flex gap-1.5 overflow-x-auto pb-1">
        {STICKER_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={cn(
              'shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium transition',
              category === cat ? 'bg-dark text-warmwhite' : 'bg-cream text-brown hover:bg-beige',
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-4 gap-2">
        {STICKERS.filter((s) => s.category === category).map((sticker) => (
          <button
            key={sticker.id}
            type="button"
            onClick={() => onAdd?.(sticker.id, color, accent)}
            className="flex aspect-square items-center justify-center rounded-lg border border-beige bg-warmwhite p-1.5 transition hover:-translate-y-0.5 hover:border-brown/40 hover:shadow-card"
            title={sticker.name}
          >
            <img
              src={stickerDataURL(sticker, color, accent)}
              alt={sticker.name}
              className="h-full w-full object-contain"
              loading="lazy"
            />
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-beige/70 bg-cream/50 p-3">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-dark">
          <Wand2 className="h-3.5 w-3.5" /> Sticker colors
        </p>
        <p className="mt-1 text-[11px] text-brown">
          {selectedSticker ? 'Recoloring the selected sticker.' : 'Colors for the next sticker you add.'}
        </p>
        <div className="mt-2 space-y-2">
          <div className="flex items-center gap-1.5">
            <span className="w-10 text-[10px] uppercase tracking-wide text-brown/70">Main</span>
            <div className="flex flex-wrap gap-1.5">
              {PALETTE.map((c) => (
                <button
                  key={`main-${c}`}
                  type="button"
                  aria-label={`Main color ${c}`}
                  onClick={() => onRecolor?.(c, accent)}
                  className={cn(
                    'h-5 w-5 rounded-full border border-dark/10',
                    color === c ? 'ring-2 ring-brown ring-offset-1' : '',
                  )}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-10 text-[10px] uppercase tracking-wide text-brown/70">Accent</span>
            <div className="flex flex-wrap gap-1.5">
              {PALETTE.map((c) => (
                <button
                  key={`accent-${c}`}
                  type="button"
                  aria-label={`Accent color ${c}`}
                  onClick={() => onRecolor?.(color, c)}
                  className={cn(
                    'h-5 w-5 rounded-full border border-dark/10',
                    accent === c ? 'ring-2 ring-brown ring-offset-1' : '',
                  )}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
