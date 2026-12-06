import { Eraser, PenLine } from 'lucide-react'
import Slider from '../../ui/Slider'
import Button from '../../ui/Button'
import { cn } from '../../../lib/utils'

const COLORS = ['#292521', '#795C4B', '#B4554E', '#E07A8B', '#8FA8C8', '#5f7a5a', '#FFFDF9']

export default function DrawPanel({ drawing, onToggle, color, width, onColor, onWidth, onClear, strokes }) {
  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => onToggle?.()}
        className={cn(
          'flex w-full items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium transition',
          drawing
            ? 'border-dark bg-dark text-warmwhite'
            : 'border-beige bg-warmwhite text-dark hover:bg-cream',
        )}
      >
        <span className="flex items-center gap-2">
          <PenLine className="h-4 w-4" /> {drawing ? 'Drawing is on' : 'Start drawing'}
        </span>
        <span
          className={cn(
            'relative h-5 w-9 rounded-full transition',
            drawing ? 'bg-softpink' : 'bg-beige',
          )}
        >
          <span
            className={cn(
              'absolute top-0.5 h-4 w-4 rounded-full bg-warmwhite shadow transition-all',
              drawing ? 'left-[18px]' : 'left-0.5',
            )}
          />
        </span>
      </button>

      <div>
        <p className="label mb-1.5">Brush color</p>
        <div className="flex flex-wrap gap-2">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Brush ${c}`}
              onClick={() => onColor?.(c)}
              className={cn(
                'h-7 w-7 rounded-full border border-dark/10 transition hover:scale-110',
                color === c ? 'ring-2 ring-brown ring-offset-2' : '',
              )}
              style={{ backgroundColor: c }}
            />
          ))}
          <label className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-dashed border-brown/40 bg-warmwhite text-[10px] text-brown">
            +
            <input
              type="color"
              value={color}
              onChange={(e) => onColor?.(e.target.value)}
              className="sr-only"
              aria-label="Custom brush color"
            />
          </label>
        </div>
      </div>

      <Slider
        label="Brush size"
        min={1}
        max={36}
        step={1}
        value={width}
        onChange={(value) => onWidth?.(value)}
        suffix="px"
      />

      <div className="flex items-center justify-between rounded-lg bg-cream/60 px-3 py-2 text-[11px] text-brown">
        <span>{strokes} stroke{strokes === 1 ? '' : 's'} on board</span>
        <Button size="xs" variant="subtle" icon={Eraser} onClick={() => onClear?.()} disabled={!strokes}>
          Clear
        </Button>
      </div>

      <p className="text-[11px] leading-relaxed text-brown/70">
        Drawing adds freehand ink on top of your frames. Press B to toggle the pen and V to return
        to selecting.
      </p>
    </div>
  )
}
