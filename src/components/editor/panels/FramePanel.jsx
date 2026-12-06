import { useState } from 'react'
import { Layers } from 'lucide-react'
import Slider from '../../ui/Slider'
import ColorSwatch from '../../ui/ColorSwatch'
import Button from '../../ui/Button'

const FRAME_COLORS = ['#FFFDF9', '#F7F1E8', '#EBCFD0', '#F3DDDE', '#E7DACA', '#C9B7A6', '#292521', '#795C4B']

export default function FramePanel({ slot, frameDefaults, onApply, onStart }) {
  const [applyAll, setApplyAll] = useState(false)
  const frame = slot?.frame || {
    color: frameDefaults?.frameColor || '#FFFDF9',
    pad: frameDefaults?.pad ?? 26,
    cap: frameDefaults?.cap ?? 64,
    radius: frameDefaults?.radius ?? 6,
    shadow: true,
  }

  const apply = (patch) => onApply?.(patch, applyAll)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 rounded-lg bg-cream/60 px-3 py-2">
        <span className="flex items-center gap-1.5 text-xs font-medium text-dark">
          <Layers className="h-3.5 w-3.5" /> {slot ? 'Selected frame' : 'All frames'}
        </span>
        <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-brown">
          <input
            type="checkbox"
            checked={applyAll}
            onChange={(e) => setApplyAll(e.target.checked)}
            className="accent-brown"
          />
          Apply to all
        </label>
      </div>

      <ColorSwatch label="Frame color" value={frame.color} presets={FRAME_COLORS} onChange={(color) => apply({ color })} />

      <Slider
        label="Padding"
        min={0}
        max={60}
        step={1}
        value={frame.pad}
        onChange={(pad) => apply({ pad })}
        onStart={onStart}
        suffix="px"
      />
      <Slider
        label="Bottom caption area"
        min={0}
        max={160}
        step={1}
        value={frame.cap}
        onChange={(cap) => apply({ cap })}
        onStart={onStart}
        suffix="px"
      />
      <Slider
        label="Corner radius"
        min={0}
        max={40}
        step={1}
        value={frame.radius}
        onChange={(radius) => apply({ radius })}
        onStart={onStart}
        suffix="px"
      />

      <label className="flex cursor-pointer items-center justify-between rounded-lg border border-beige bg-warmwhite px-3 py-2 text-xs text-brown">
        Soft drop shadow
        <input
          type="checkbox"
          checked={frame.shadow !== false}
          onChange={(e) => apply({ shadow: e.target.checked })}
          className="accent-brown"
        />
      </label>

      <Button variant="subtle" size="sm" className="w-full" onClick={() => onApply?.({ reset: true }, true)}>
        Reset all frames
      </Button>
    </div>
  )
}
