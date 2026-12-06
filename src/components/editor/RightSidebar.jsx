import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Copy,
  Crop,
  FlipHorizontal2,
  FlipVertical2,
  Image,
  Layers,
  Maximize2,
  MoveHorizontal,
  MoveVertical,
  Palette,
  RotateCw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Type,
} from 'lucide-react'
import Slider from '../ui/Slider'
import Button from '../ui/Button'
import ColorSwatch from '../ui/ColorSwatch'
import { FONTS } from '../../lib/fonts'
import { ADJUST_CONTROLS, normalizeAdjust } from '../../lib/filters'
import { cn } from '../../lib/utils'

const FRAME_COLORS = ['#FFFDF9', '#F7F1E8', '#EBCFD0', '#F3DDDE', '#E7DACA', '#C9B7A6', '#292521', '#795C4B']
const TEXT_COLORS = ['#292521', '#795C4B', '#B4554E', '#E07A8B', '#8FA8C8', '#5f7a5a', '#FFFDF9', '#C9B7A6']
const STICKER_COLORS = ['#E07A8B', '#C58AA0', '#D8B7B9', '#795C4B', '#292521', '#A8BFB0', '#C9B7A6', '#8FA8C8']

function Section({ title, icon: Icon, children, action }) {
  return (
    <div className="border-b border-beige/60 px-4 py-4 last:border-b-0">
      <div className="mb-2.5 flex items-center justify-between">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-brown">
          {Icon ? <Icon className="h-3.5 w-3.5" /> : null}
          {title}
        </p>
        {action}
      </div>
      {children}
    </div>
  )
}

function EmptyInspector({ onOpenPanel }) {
  const quick = [
    { id: 'photos', label: 'Add photos', icon: Image },
    { id: 'layout', label: 'Change layout', icon: Layers },
    { id: 'filters', label: 'Apply a filter', icon: SlidersHorizontal },
    { id: 'background', label: 'Background', icon: Palette },
    { id: 'text', label: 'Add text', icon: Type },
  ]
  return (
    <div className="space-y-4 px-4 py-4">
      <div className="rounded-xl bg-cream/60 p-3">
        <p className="flex items-center gap-1.5 text-sm font-semibold text-dark">
          <Sparkles className="h-4 w-4 text-brown" /> Nothing selected
        </p>
        <p className="mt-1 text-xs leading-relaxed text-brown">
          Click a frame to fine-tune its border and crop, or double-click text to edit it.
        </p>
      </div>
      <div className="space-y-1.5">
        {quick.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onOpenPanel?.(item.id)}
            className="flex w-full items-center justify-between rounded-lg border border-beige bg-warmwhite px-3 py-2 text-xs font-medium text-brown transition hover:bg-cream"
          >
            <span className="flex items-center gap-2">
              <item.icon className="h-3.5 w-3.5" /> {item.label}
            </span>
            <span className="text-brown/40">›</span>
          </button>
        ))}
      </div>
      <p className="text-[11px] leading-relaxed text-brown/70">
        Tip: press Delete to remove a selected item, Ctrl+Z to undo and click outside the board to
        deselect.
      </p>
    </div>
  )
}

function OrderButtons({ onOrder }) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => onOrder?.('forward')}
        aria-label="Bring forward"
        title="Bring forward"
        className="rounded-md border border-beige p-1.5 text-brown transition hover:bg-cream"
      >
        <ArrowUp className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={() => onOrder?.('backward')}
        aria-label="Send backward"
        title="Send backward"
        className="rounded-md border border-beige p-1.5 text-brown transition hover:bg-cream"
      >
        <ArrowDown className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}

function SlotInspector({ slot, onFrameChange, onFrameStart, onPhotoChange, onPhotoStart, onResetCrop, onAdjust, onAdjustStart, onResetAdjust, onCrop, onReplacePhoto }) {
  const frame = slot.frame
  const photo = slot.photo || {}
  const adjust = normalizeAdjust(photo.adjust)

  return (
    <>
      <Section title="Frame" icon={Layers}>
        <ColorSwatch value={frame.color} presets={FRAME_COLORS} onChange={(color) => onFrameChange?.({ color })} />
        <div className="mt-3 space-y-3">
          <Slider label="Padding" min={0} max={60} step={1} value={frame.pad} onStart={onFrameStart} onChange={(pad) => onFrameChange?.({ pad })} suffix="px" />
          <Slider label="Caption area" min={0} max={160} step={1} value={frame.cap} onStart={onFrameStart} onChange={(cap) => onFrameChange?.({ cap })} suffix="px" />
          <Slider label="Corner radius" min={0} max={40} step={1} value={frame.radius} onStart={onFrameStart} onChange={(radius) => onFrameChange?.({ radius })} suffix="px" />
          <label className="flex cursor-pointer items-center justify-between text-xs text-brown">
            Soft shadow
            <input
              type="checkbox"
              checked={frame.shadow !== false}
              onChange={(e) => {
                onFrameStart?.()
                onFrameChange?.({ shadow: e.target.checked })
              }}
              className="accent-brown"
            />
          </label>
        </div>
      </Section>

      <Section title="Photo crop" icon={Crop}>
        {slot.assetId ? (
          <>
            <div className="mb-3 flex gap-1.5">
              <Button size="xs" variant="outline" icon={Crop} onClick={onCrop} className="flex-1">
                Crop
              </Button>
              <Button size="xs" variant="outline" icon={Image} onClick={onReplacePhoto} className="flex-1">
                Replace
              </Button>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onPhotoChange?.({ flipX: !photo.flipX })}
                className={cn('flex flex-1 items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-xs transition', photo.flipX ? 'border-brown bg-cream text-dark' : 'border-beige text-brown hover:bg-cream')}
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" /> Flip
              </button>
              <button
                type="button"
                onClick={() => onPhotoChange?.({ flipY: !photo.flipY })}
                className={cn('flex flex-1 items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-xs transition', photo.flipY ? 'border-brown bg-cream text-dark' : 'border-beige text-brown hover:bg-cream')}
              >
                <FlipVertical2 className="h-3.5 w-3.5" /> Invert
              </button>
              <button
                type="button"
                onClick={() => onPhotoChange?.({ rotate90: true })}
                className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-beige px-2 py-1.5 text-xs text-brown transition hover:bg-cream"
              >
                <RotateCw className="h-3.5 w-3.5" /> Rotate
              </button>
            </div>
            <div className="mt-3 space-y-3">
              <Slider label="Zoom" icon={undefined} min={1} max={4} step={0.01} value={photo.zoom ?? 1} onStart={onPhotoStart} onChange={(zoom) => onPhotoChange?.({ zoom })} formatValue={(v) => `${v.toFixed(2)}×`} />
              <Slider label="Pan horizontal" min={0} max={1} step={0.01} value={photo.panX ?? 0.5} onStart={onPhotoStart} onChange={(panX) => onPhotoChange?.({ panX })} />
              <Slider label="Pan vertical" min={0} max={1} step={0.01} value={photo.panY ?? 0.5} onStart={onPhotoStart} onChange={(panY) => onPhotoChange?.({ panY })} />
            </div>
            <Button size="xs" variant="subtle" className="mt-3 w-full" onClick={onResetCrop}>
              Reset crop
            </Button>
          </>
        ) : (
          <div className="rounded-lg border border-dashed border-beige px-3 py-4 text-center text-xs text-brown/70">
            <MoveHorizontal className="mx-auto mb-1 h-4 w-4" />
            Add a photo to this frame to crop and adjust it.
            <Button size="xs" variant="outline" icon={Image} className="mx-auto mt-2" onClick={onReplacePhoto}>
              Add photo
            </Button>
          </div>
        )}
      </Section>

      <Section title="Effects" icon={SlidersHorizontal}>
        <div className="space-y-3">
          {ADJUST_CONTROLS.filter((c) => ['brightness', 'contrast', 'saturation', 'vignette', 'blur'].includes(c.key)).map((control) => (
            <Slider
              key={control.key}
              label={control.label}
              min={control.min}
              max={control.max}
              step={control.step}
              value={adjust[control.key] ?? 0}
              onStart={onAdjustStart}
              onChange={(value) => onAdjust?.(control.key, value)}
            />
          ))}
          <Button size="xs" variant="subtle" className="w-full" icon={Sparkles} onClick={onResetAdjust}>
            Reset effects
          </Button>
        </div>
      </Section>
    </>
  )
}

function TextInspector({ object, onTextChange, onTextStart, onOrder, onDuplicate, onDelete }) {
  const align = object.textAlign || 'center'
  return (
    <>
      <Section title="Caption text" icon={Type}>
        <textarea
          className="input-base min-h-[70px] resize-y text-sm"
          value={object.text || ''}
          onFocus={onTextStart}
          onChange={(e) => onTextChange?.({ text: e.target.value })}
          placeholder="Write a caption…"
        />
        <div className="mt-3">
          <p className="mb-1.5 text-xs font-medium text-brown">Font</p>
          <select
            className="input-base"
            value={object.fontFamily || 'Caveat'}
            onChange={(e) => {
              onTextStart?.()
              onTextChange?.({ fontFamily: e.target.value })
            }}
          >
            {FONTS.map((font) => (
              <option key={font.id} value={font.id}>
                {font.label}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-3">
          <Slider label="Size" min={10} max={180} step={1} value={object.fontSize || 40} onStart={onTextStart} onChange={(fontSize) => onTextChange?.({ fontSize })} suffix="px" />
        </div>
        <div className="mt-3">
          <ColorSwatch label="Color" value={object.fill || '#292521'} presets={TEXT_COLORS} onChange={(fill) => onTextChange?.({ fill })} />
        </div>
        <div className="mt-3 flex items-center gap-1.5">
          {[
            { id: 'left', icon: AlignLeft },
            { id: 'center', icon: AlignCenter },
            { id: 'right', icon: AlignRight },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Align ${item.id}`}
              onClick={() => {
                onTextStart?.()
                onTextChange?.({ textAlign: item.id })
              }}
              className={cn(
                'flex flex-1 items-center justify-center rounded-lg border py-1.5 transition',
                align === item.id ? 'border-brown bg-cream text-dark' : 'border-beige text-brown hover:bg-cream',
              )}
            >
              <item.icon className="h-4 w-4" />
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              onTextStart?.()
              onTextChange?.({ fontWeight: object.fontWeight === 'bold' ? 'normal' : 'bold' })
            }}
            className={cn('flex-1 rounded-lg border py-1.5 text-xs font-bold transition', object.fontWeight === 'bold' ? 'border-brown bg-cream text-dark' : 'border-beige text-brown hover:bg-cream')}
          >
            B
          </button>
          <button
            type="button"
            onClick={() => {
              onTextStart?.()
              onTextChange?.({ fontStyle: object.fontStyle === 'italic' ? 'normal' : 'italic' })
            }}
            className={cn('flex-1 rounded-lg border py-1.5 text-xs italic transition', object.fontStyle === 'italic' ? 'border-brown bg-cream text-dark' : 'border-beige text-brown hover:bg-cream')}
          >
            I
          </button>
        </div>
        <label className="mt-3 flex cursor-pointer items-center justify-between text-xs text-brown">
          Soft text shadow
          <input
            type="checkbox"
            checked={!!object.shadow}
            onChange={(e) => {
              onTextStart?.()
              onTextChange?.({ toggleShadow: e.target.checked })
            }}
            className="accent-brown"
          />
        </label>
      </Section>
      <Section title="Actions">
        <div className="flex flex-wrap items-center gap-1.5">
          <OrderButtons onOrder={onOrder} />
          <Button size="xs" variant="subtle" icon={Copy} onClick={onDuplicate}>
            Duplicate
          </Button>
          <Button size="xs" variant="danger" icon={Trash2} onClick={onDelete}>
            Delete
          </Button>
        </div>
      </Section>
    </>
  )
}

function StickerInspector({ object, onStickerRecolor, onStickerChange, onStickerStart, onOrder, onDuplicate, onDelete }) {
  const size = Math.round((object.width || 120) * (object.scaleX || 1))
  return (
    <>
      <Section title="Sticker" icon={Sparkles}>
        <p className="text-[11px] text-brown/70">Main colour</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {STICKER_COLORS.map((c) => (
            <button
              key={`c-${c}`}
              type="button"
              aria-label={`Sticker color ${c}`}
              onClick={() => onStickerRecolor?.(c, object.stickerAccent)}
              className={cn('h-6 w-6 rounded-full border border-dark/10', object.stickerColor === c ? 'ring-2 ring-brown ring-offset-1' : '')}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
        <p className="mt-2.5 text-[11px] text-brown/70">Accent colour</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {STICKER_COLORS.map((c) => (
            <button
              key={`a-${c}`}
              type="button"
              aria-label={`Sticker accent ${c}`}
              onClick={() => onStickerRecolor?.(object.stickerColor, c)}
              className={cn('h-6 w-6 rounded-full border border-dark/10', object.stickerAccent === c ? 'ring-2 ring-brown ring-offset-1' : '')}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
        <div className="mt-3 space-y-3">
          <Slider label="Size" min={20} max={420} step={1} value={size} onStart={onStickerStart} onChange={(value) => onStickerChange?.({ scaleTo: value })} suffix="px" />
          <Slider label="Rotation" min={-180} max={180} step={1} value={object.angle || 0} onStart={onStickerStart} onChange={(angle) => onStickerChange?.({ angle })} suffix="°" />
        </div>
        <button
          type="button"
          onClick={() => onStickerChange?.({ flipX: !object.flipX })}
          className={cn('mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border py-1.5 text-xs transition', object.flipX ? 'border-brown bg-cream text-dark' : 'border-beige text-brown hover:bg-cream')}
        >
          <FlipHorizontal2 className="h-3.5 w-3.5" /> Flip horizontally
        </button>
      </Section>
      <Section title="Actions">
        <div className="flex flex-wrap items-center gap-1.5">
          <OrderButtons onOrder={onOrder} />
          <Button size="xs" variant="subtle" icon={Copy} onClick={onDuplicate}>
            Duplicate
          </Button>
          <Button size="xs" variant="danger" icon={Trash2} onClick={onDelete}>
            Delete
          </Button>
        </div>
      </Section>
    </>
  )
}

function DrawingInspector({ object, onDrawingChange, onOrder, onDuplicate, onDelete }) {
  return (
    <>
      <Section title="Ink stroke" icon={MoveHorizontal}>
        <div className="space-y-3">
          <Slider label="Thickness" min={1} max={40} step={1} value={object.strokeWidth || 4} onChange={(strokeWidth) => onDrawingChange?.({ strokeWidth })} suffix="px" />
          <ColorSwatch value={object.stroke || '#292521'} presets={TEXT_COLORS} onChange={(stroke) => onDrawingChange?.({ stroke })} />
        </div>
      </Section>
      <Section title="Actions">
        <div className="flex flex-wrap items-center gap-1.5">
          <OrderButtons onOrder={onOrder} />
          <Button size="xs" variant="subtle" icon={Copy} onClick={onDuplicate}>
            Duplicate
          </Button>
          <Button size="xs" variant="danger" icon={Trash2} onClick={onDelete}>
            Delete
          </Button>
        </div>
      </Section>
    </>
  )
}

export default function RightSidebar(props) {
  const {
    selection,
    slot,
    onOpenPanel,
    onFrameChange,
    onFrameStart,
    onPhotoChange,
    onPhotoStart,
    onResetCrop,
    onAdjust,
    onAdjustStart,
    onResetAdjust,
    onCrop,
    onReplacePhoto,
    onTextChange,
    onTextStart,
    onOrder,
    onDuplicate,
    onDelete,
    onStickerRecolor,
    onStickerChange,
    onStickerStart,
    onDrawingChange,
    selectedCount,
  } = props

  const type = selection?.type

  return (
    <div className="scroll-thin flex h-full flex-col overflow-y-auto">
      <div className="flex items-center justify-between border-b border-beige/70 px-4 py-3">
        <p className="flex items-center gap-1.5 font-serif text-sm font-semibold text-dark">
          <Maximize2 className="h-4 w-4 text-brown" /> Settings
        </p>
        <span className="rounded-full bg-cream px-2 py-0.5 text-[10px] uppercase tracking-wide text-brown/70">
          {type ? type : 'project'}
        </span>
      </div>

      {!type ? <EmptyInspector onOpenPanel={onOpenPanel} /> : null}

      {type === 'multiple' ? (
        <div className="space-y-4 px-4 py-4">
          <p className="text-sm text-brown">
            {selectedCount} item{selectedCount === 1 ? '' : 's'} selected. Move or scale them
            together, or delete the selection.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="subtle" icon={Copy} onClick={onDuplicate}>
              Duplicate
            </Button>
            <Button size="sm" variant="danger" icon={Trash2} onClick={onDelete}>
              Delete
            </Button>
          </div>
        </div>
      ) : null}

      {type === 'slot' && slot ? (
        <SlotInspector
          slot={slot}
          onFrameChange={onFrameChange}
          onFrameStart={onFrameStart}
          onPhotoChange={onPhotoChange}
          onPhotoStart={onPhotoStart}
          onResetCrop={onResetCrop}
          onAdjust={onAdjust}
          onAdjustStart={onAdjustStart}
          onResetAdjust={onResetAdjust}
          onCrop={onCrop}
          onReplacePhoto={onReplacePhoto}
        />
      ) : null}

      {type === 'text' && selection.object ? (
        <TextInspector
          object={selection.object}
          onTextChange={onTextChange}
          onTextStart={onTextStart}
          onOrder={onOrder}
          onDuplicate={onDuplicate}
          onDelete={onDelete}
        />
      ) : null}

      {type === 'sticker' && selection.object ? (
        <StickerInspector
          object={selection.object}
          onStickerRecolor={onStickerRecolor}
          onStickerChange={onStickerChange}
          onStickerStart={onStickerStart}
          onOrder={onOrder}
          onDuplicate={onDuplicate}
          onDelete={onDelete}
        />
      ) : null}

      {type === 'drawing' && selection.object ? (
        <DrawingInspector
          object={selection.object}
          onDrawingChange={onDrawingChange}
          onOrder={onOrder}
          onDuplicate={onDuplicate}
          onDelete={onDelete}
        />
      ) : null}

      {type === 'object' && selection.object ? (
        <Section title="Object" icon={MoveVertical}>
          <div className="flex flex-wrap items-center gap-1.5">
            <OrderButtons onOrder={onOrder} />
            <Button size="xs" variant="subtle" icon={Copy} onClick={onDuplicate}>
              Duplicate
            </Button>
            <Button size="xs" variant="danger" icon={Trash2} onClick={onDelete}>
              Delete
            </Button>
          </div>
        </Section>
      ) : null}

      <div className="mt-auto flex items-center justify-between border-t border-beige/60 px-4 py-2.5 text-[10px] text-brown/60">
        <button type="button" onClick={() => onOpenPanel?.('photos')} className="flex items-center gap-1 hover:text-brown">
          <Search className="h-3 w-3" /> Photos
        </button>
        <span>{selectedCount ? `${selectedCount} selected` : 'Press ? for tips'}</span>
      </div>
    </div>
  )
}
