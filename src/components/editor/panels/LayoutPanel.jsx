import { useMemo, useState } from 'react'
import { LayoutGrid, Plus, Minus } from 'lucide-react'
import { layoutCategoryGroups } from '../../../lib/layouts'
import { cn } from '../../../lib/utils'
import Button from '../../ui/Button'

function LayoutThumb({ layout }) {
  const { board } = layout
  return (
    <div
      className="relative w-full overflow-hidden rounded-md bg-cream/80 ring-1 ring-beige"
      style={{ aspectRatio: `${board.w} / ${board.h}` }}
    >
      {layout.slots.map((slot, index) => (
        <div
          key={index}
          className="absolute rounded-[2px] border border-brown/20 bg-warmwhite shadow-sm"
          style={{
            left: `${(slot.x / board.w) * 100}%`,
            top: `${(slot.y / board.h) * 100}%`,
            width: `${(slot.w / board.w) * 100}%`,
            height: `${(slot.h / board.h) * 100}%`,
          }}
        >
          <div className="m-[14%] h-[58%] rounded-[1px] bg-gradient-to-br from-beige to-brown/30" />
        </div>
      ))}
    </div>
  )
}

export default function LayoutPanel({ layoutId, layoutOptions, onChangeLayout, onApplyCustom, slotCount }) {
  const groups = useMemo(() => layoutCategoryGroups(), [])
  const [rows, setRows] = useState(layoutOptions?.rows || 2)
  const [cols, setCols] = useState(layoutOptions?.cols || 2)

  return (
    <div className="space-y-5">
      <p className="text-xs leading-relaxed text-brown">
        Switching layout keeps your photos in order. A few changes may leave empty frames to fill.
      </p>
      {groups.map((group) => (
        <div key={group.title}>
          <p className="label mb-2">{group.title}</p>
          <div className="grid grid-cols-3 gap-2">
            {group.items.map((layout) => {
              const active = layoutId === layout.id
              return (
                <button
                  key={layout.id}
                  type="button"
                  onClick={() => onChangeLayout(layout.id)}
                  className={cn(
                    'rounded-lg border p-1.5 text-left transition',
                    active
                      ? 'border-brown bg-warmwhite ring-2 ring-brown/25'
                      : 'border-beige bg-warmwhite hover:border-brown/40',
                  )}
                  title={layout.name}
                >
                  <LayoutThumb layout={layout} />
                  <span className="mt-1 block truncate text-[10px] font-medium leading-tight text-brown">
                    {layout.name}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      ))}

      <div className="rounded-xl border border-beige/70 bg-cream/50 p-3">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-dark">
          <LayoutGrid className="h-3.5 w-3.5" /> Custom collage grid
        </p>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <div>
            <p className="text-[11px] text-brown">Rows</p>
            <div className="mt-1 flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Fewer rows"
                onClick={() => setRows((r) => Math.max(1, r - 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-beige bg-warmwhite text-brown"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-5 text-center text-sm font-semibold text-dark">{rows}</span>
              <button
                type="button"
                aria-label="More rows"
                onClick={() => setRows((r) => Math.min(4, r + 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-beige bg-warmwhite text-brown"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <div>
            <p className="text-[11px] text-brown">Columns</p>
            <div className="mt-1 flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Fewer columns"
                onClick={() => setCols((c) => Math.max(1, c - 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-beige bg-warmwhite text-brown"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-5 text-center text-sm font-semibold text-dark">{cols}</span>
              <button
                type="button"
                aria-label="More columns"
                onClick={() => setCols((c) => Math.min(4, c + 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-beige bg-warmwhite text-brown"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
        <Button
          size="sm"
          variant="outline"
          className="mt-3 w-full"
          onClick={() => onApplyCustom(rows, cols)}
          disabled={layoutId === 'custom' && rows === layoutOptions?.rows && cols === layoutOptions?.cols}
        >
          Apply {rows} × {cols} grid
        </Button>
        <p className="mt-2 text-[10px] text-brown/60">
          Current layout: {slotCount} frame{slotCount === 1 ? '' : 's'}
        </p>
      </div>
    </div>
  )
}
