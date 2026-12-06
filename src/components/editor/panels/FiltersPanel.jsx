import { useState } from 'react'
import { RotateCcw, Sparkles } from 'lucide-react'
import Slider from '../../ui/Slider'
import Button from '../../ui/Button'
import { ADJUST_CONTROLS, FILTER_PRESETS, normalizeAdjust } from '../../../lib/filters'
import { cn } from '../../../lib/utils'

function presetSwatch(preset) {
  const adjust = { ...preset.adjust }
  const brightness = 1 + (adjust.brightness || 0)
  const contrast = 1 + (adjust.contrast || 0)
  const saturate = 1 + (adjust.saturation || 0)
  const sepia = adjust.sepia || 0
  return {
    filter: `brightness(${brightness}) contrast(${contrast}) saturate(${Math.max(0, saturate)}) sepia(${sepia})`,
  }
}

export default function FiltersPanel({ slot, slotCount, onPreset, onAdjust, onReset, onStart }) {
  const [applyAll, setApplyAll] = useState(!slot)
  const adjust = normalizeAdjust(slot?.photo?.adjust)
  const activePreset = slot?.photo?.preset || 'original'

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 rounded-lg bg-cream/60 px-3 py-2">
        <span className="flex items-center gap-1.5 text-xs font-medium text-dark">
          <Sparkles className="h-3.5 w-3.5" /> {slot ? 'Selected photo' : 'All photos'}
        </span>
        <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-brown">
          <input
            type="checkbox"
            checked={applyAll}
            disabled={slotCount < 2}
            onChange={(e) => setApplyAll(e.target.checked)}
            className="accent-brown"
          />
          Apply to all
        </label>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {FILTER_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => onPreset?.(preset.id, applyAll)}
            className={cn(
              'group overflow-hidden rounded-lg border text-left transition',
              activePreset === preset.id
                ? 'border-brown ring-2 ring-brown/25'
                : 'border-beige hover:border-brown/40',
            )}
            title={preset.name}
          >
            <div
              className="h-10 w-full bg-gradient-to-br from-[#E7DACA] via-[#C9B7A6] to-[#795C4B]"
              style={presetSwatch(preset)}
            />
            <span className="block truncate px-1.5 py-1 text-[10px] font-medium text-brown">
              {preset.name}
            </span>
          </button>
        ))}
      </div>

      <div className="space-y-3 border-t border-beige/70 pt-3">
        {ADJUST_CONTROLS.map((control) => (
          <Slider
            key={control.key}
            label={control.label}
            min={control.min}
            max={control.max}
            step={control.step}
            value={adjust[control.key] ?? 0}
            onStart={onStart}
            onChange={(value) => onAdjust?.(control.key, value, applyAll)}
          />
        ))}
      </div>

      <Button variant="subtle" size="sm" className="w-full" icon={RotateCcw} onClick={() => onReset?.(applyAll)}>
        Reset adjustments
      </Button>
      <p className="text-[11px] leading-relaxed text-brown/70">
        Presets are a starting point — tweak the sliders for your own look. Sepia strength is set by
        the Sepia and Vintage presets.
      </p>
    </div>
  )
}
