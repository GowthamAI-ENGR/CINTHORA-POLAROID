import { useMemo, useState } from 'react'
import { Check, ImagePlus, Palette, Upload } from 'lucide-react'
import {
  GRADIENTS,
  PATTERNS,
  SOLID_COLORS,
  TEXTURES,
  backgroundCss,
  backgroundToDataURL,
} from '../../../lib/backgrounds'
import { cn } from '../../../lib/utils'
import { ACCEPT_STRING } from '../../../lib/image'

const TABS = [
  { id: 'solids', label: 'Colors' },
  { id: 'gradients', label: 'Gradients' },
  { id: 'patterns', label: 'Patterns' },
  { id: 'textures', label: 'Textures' },
  { id: 'upload', label: 'Photo' },
]

export default function BackgroundPanel({ background, onApply, onUpload, uploading }) {
  const [tab, setTab] = useState('solids')
  const [ink, setInk] = useState('#D8B7B9')
  const [base, setBase] = useState('#FFFDF9')

  const patternThumbs = useMemo(
    () =>
      PATTERNS.map((pattern) => ({
        ...pattern,
        src: backgroundToDataURL(
          { type: 'pattern', pattern: pattern.id, color: base, ink },
          { w: 160, h: 160 },
        ),
      })),
    [base, ink],
  )

  const textureThumbs = useMemo(
    () =>
      TEXTURES.map((texture) => ({
        ...texture,
        src: backgroundToDataURL(
          { type: 'texture', texture: texture.id, color: texture.color },
          { w: 160, h: 160 },
        ),
      })),
    [],
  )

  return (
    <div className="space-y-4">
      <div className="scroll-thin flex gap-1.5 overflow-x-auto pb-1">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              'shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium transition',
              tab === item.id ? 'bg-dark text-warmwhite' : 'bg-cream text-brown hover:bg-beige',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'solids' ? (
        <div className="grid grid-cols-6 gap-2">
          {SOLID_COLORS.map((color) => {
            const active = background?.type === 'solid' && background?.color === color
            return (
              <button
                key={color}
                type="button"
                onClick={() => onApply?.({ type: 'solid', color })}
                aria-label={`Background ${color}`}
                className={cn(
                  'relative aspect-square rounded-lg border border-dark/10 transition hover:scale-105',
                  active ? 'ring-2 ring-brown ring-offset-2' : '',
                )}
                style={{ backgroundColor: color }}
              >
                {active ? (
                  <Check className="absolute inset-0 m-auto h-4 w-4 text-warmwhite mix-blend-difference" />
                ) : null}
              </button>
            )
          })}
          <label className="flex aspect-square cursor-pointer items-center justify-center rounded-lg border border-dashed border-brown/40 bg-warmwhite text-brown">
            <Palette className="h-4 w-4" />
            <input
              type="color"
              className="sr-only"
              onChange={(e) => onApply?.({ type: 'solid', color: e.target.value })}
              aria-label="Custom background color"
            />
          </label>
        </div>
      ) : null}

      {tab === 'gradients' ? (
        <div className="grid grid-cols-2 gap-2">
          {GRADIENTS.map((gradient) => {
            const active =
              background?.type === 'gradient' &&
              background?.gradient?.from === gradient.from &&
              background?.gradient?.to === gradient.to
            return (
              <button
                key={gradient.id}
                type="button"
                onClick={() => onApply?.({ type: 'gradient', gradient: { ...gradient } })}
                className={cn(
                  'relative h-16 overflow-hidden rounded-lg border border-dark/10 transition hover:scale-[1.02]',
                  active ? 'ring-2 ring-brown ring-offset-2' : '',
                )}
                style={{
                  background: `linear-gradient(${gradient.angle}deg, ${gradient.from}, ${gradient.to})`,
                }}
                aria-label={`${gradient.id} gradient`}
              >
                <span className="absolute bottom-1 left-2 text-[10px] font-medium capitalize text-dark/70">
                  {gradient.id}
                </span>
              </button>
            )
          })}
        </div>
      ) : null}

      {tab === 'patterns' ? (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <label className="flex flex-1 items-center gap-2 text-[11px] text-brown">
              Base
              <input
                type="color"
                value={base}
                onChange={(e) => setBase(e.target.value)}
                className="h-6 w-8 cursor-pointer rounded border border-beige bg-transparent"
              />
            </label>
            <label className="flex flex-1 items-center gap-2 text-[11px] text-brown">
              Ink
              <input
                type="color"
                value={ink}
                onChange={(e) => setInk(e.target.value)}
                className="h-6 w-8 cursor-pointer rounded border border-beige bg-transparent"
              />
            </label>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {patternThumbs.map((pattern) => {
              const active = background?.type === 'pattern' && background?.pattern === pattern.id
              return (
                <button
                  key={pattern.id}
                  type="button"
                  onClick={() =>
                    onApply?.({ type: 'pattern', pattern: pattern.id, color: base, ink })
                  }
                  className={cn(
                    'overflow-hidden rounded-lg border border-beige bg-warmwhite transition hover:-translate-y-0.5',
                    active ? 'ring-2 ring-brown' : '',
                  )}
                >
                  <img src={pattern.src} alt={pattern.name} className="aspect-square w-full object-cover" />
                  <span className="block px-1 py-1 text-[10px] text-brown">{pattern.name}</span>
                </button>
              )
            })}
          </div>
        </div>
      ) : null}

      {tab === 'textures' ? (
        <div className="grid grid-cols-2 gap-2">
          {textureThumbs.map((texture) => {
            const active = background?.type === 'texture' && background?.texture === texture.id
            return (
              <button
                key={texture.id}
                type="button"
                onClick={() =>
                  onApply?.({ type: 'texture', texture: texture.id, color: texture.color })
                }
                className={cn(
                  'overflow-hidden rounded-lg border border-beige bg-warmwhite transition hover:-translate-y-0.5',
                  active ? 'ring-2 ring-brown' : '',
                )}
              >
                <img src={texture.src} alt={texture.name} className="aspect-video w-full object-cover" />
                <span className="block px-1 py-1 text-[10px] text-brown">{texture.name}</span>
              </button>
            )
          })}
        </div>
      ) : null}

      {tab === 'upload' ? (
        <div className="space-y-3">
          {background?.type === 'custom' && background?.assetId ? (
            <div className="overflow-hidden rounded-lg border border-beige">
              <img src={backgroundCss(background)} alt="Custom background" className="h-24 w-full object-cover" />
            </div>
          ) : null}
          <label className="flex cursor-pointer flex-col items-center rounded-xl border border-dashed border-brown/35 bg-warmwhite px-4 py-6 text-center transition hover:bg-cream/60">
            {uploading ? (
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-brown/30 border-t-brown" />
            ) : (
              <Upload className="h-5 w-5 text-brown" />
            )}
            <span className="mt-2 text-sm font-medium text-dark">
              {uploading ? 'Processing…' : 'Upload background photo'}
            </span>
            <span className="mt-0.5 text-[11px] text-brown">JPG, PNG or WebP</span>
            <input
              type="file"
              accept={ACCEPT_STRING}
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (file) onUpload?.(file)
              }}
            />
          </label>
          <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-brown/70">
            <ImagePlus className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            A background photo is cropped to fill the whole board and sits behind your frames.
          </p>
        </div>
      ) : null}
    </div>
  )
}
