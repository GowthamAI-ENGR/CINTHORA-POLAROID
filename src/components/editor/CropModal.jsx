import { useEffect, useRef, useState } from 'react'
import { Crop, FlipHorizontal2, FlipVertical2, RotateCcw } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Slider from '../ui/Slider'
import { cn } from '../../lib/utils'

export default function CropModal({ open, onClose, slot, asset, aspect, onApply }) {
  const [zoom, setZoom] = useState(1)
  const [panX, setPanX] = useState(0.5)
  const [panY, setPanY] = useState(0.5)
  const [flipX, setFlipX] = useState(false)
  const [flipY, setFlipY] = useState(false)
  const dragRef = useRef(null)
  const boxRef = useRef(null)

  useEffect(() => {
    if (!open || !slot) return
    setZoom(slot.photo?.zoom ?? 1)
    setPanX(slot.photo?.panX ?? 0.5)
    setPanY(slot.photo?.panY ?? 0.5)
    setFlipX(!!slot.photo?.flipX)
    setFlipY(!!slot.photo?.flipY)
  }, [open, slot])

  const onPointerDown = (event) => {
    const rect = boxRef.current?.getBoundingClientRect()
    if (!rect) return
    dragRef.current = { x: event.clientX, y: event.clientY, panX, panY, rect }
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  const onPointerMove = (event) => {
    const drag = dragRef.current
    if (!drag) return
    const dx = (event.clientX - drag.x) / (drag.rect.width * Math.max(1, zoom))
    const dy = (event.clientY - drag.y) / (drag.rect.height * Math.max(1, zoom))
    setPanX(Math.min(1, Math.max(0, drag.panX - dx)))
    setPanY(Math.min(1, Math.max(0, drag.panY - dy)))
  }

  const onPointerUp = () => {
    dragRef.current = null
  }

  const apply = () => {
    onApply?.({ zoom, panX, panY, flipX, flipY })
    onClose?.()
  }

  const reset = () => {
    setZoom(1)
    setPanX(0.5)
    setPanY(0.5)
    setFlipX(false)
    setFlipY(false)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Crop photo"
      subtitle="Drag to reposition, then zoom in for a tighter crop."
      size="lg"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button icon={Crop} onClick={apply}>
            Apply crop
          </Button>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-[1.1fr_0.9fr]">
        <div
          ref={boxRef}
          className="relative max-h-[46vh] w-full cursor-grab touch-none overflow-hidden rounded-xl bg-cream ring-1 ring-beige active:cursor-grabbing"
          style={{ aspectRatio: aspect || '1 / 1' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          {asset?.dataURL ? (
            <img
              src={asset.dataURL}
              alt="Crop preview"
              draggable={false}
              className="pointer-events-none absolute select-none object-cover"
              style={{
                width: `${zoom * 100}%`,
                height: `${zoom * 100}%`,
                left: `${-((zoom - 1) * panX) * 100}%`,
                top: `${-((zoom - 1) * panY) * 100}%`,
                transform: `scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1})`,
              }}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-brown/60">
              No photo in this frame
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 border border-warmwhite/60" />
        </div>

        <div className="space-y-3">
          <Slider label="Zoom" min={1} max={4} step={0.01} value={zoom} onChange={setZoom} formatValue={(v) => `${v.toFixed(2)}×`} />
          <Slider label="Horizontal" min={0} max={1} step={0.01} value={panX} onChange={setPanX} />
          <Slider label="Vertical" min={0} max={1} step={0.01} value={panY} onChange={setPanY} />
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setFlipX((v) => !v)}
              className={cn('flex flex-1 items-center justify-center gap-1 rounded-lg border py-2 text-xs transition', flipX ? 'border-brown bg-cream text-dark' : 'border-beige text-brown hover:bg-cream')}
            >
              <FlipHorizontal2 className="h-4 w-4" /> Flip X
            </button>
            <button
              type="button"
              onClick={() => setFlipY((v) => !v)}
              className={cn('flex flex-1 items-center justify-center gap-1 rounded-lg border py-2 text-xs transition', flipY ? 'border-brown bg-cream text-dark' : 'border-beige text-brown hover:bg-cream')}
            >
              <FlipVertical2 className="h-4 w-4" /> Flip Y
            </button>
          </div>
          <Button variant="subtle" size="sm" icon={RotateCcw} className="w-full" onClick={reset}>
            Reset crop
          </Button>
          <p className="text-[11px] leading-relaxed text-brown/70">
            The frame keeps its position on the board — only the photo inside moves and scales.
          </p>
        </div>
      </div>
    </Modal>
  )
}
