import { useMemo } from 'react'
import { getLayout } from '../../lib/layouts'
import { backgroundCss } from '../../lib/backgrounds'
import { filterCssPreview, presetAdjust } from '../../lib/filters'
import { cn, mixHex } from '../../lib/utils'

const PHOTO_TINTS = ['#D9B8A0', '#B7C8B2', '#D6B4C0', '#C9B7A6', '#AEBFCB', '#DCC7A8', '#C4B0C9']

function photoGradient(accent, index) {
  const base = PHOTO_TINTS[index % PHOTO_TINTS.length]
  const top = mixHex(base, accent || '#EBCFD0', 0.35)
  const bottom = mixHex(base, '#795C4B', 0.18)
  return `radial-gradient(120% 90% at 25% 18%, rgba(255,253,249,0.75) 0%, rgba(255,253,249,0) 42%), linear-gradient(150deg, ${top} 0%, ${base} 48%, ${bottom} 100%)`
}

export default function TemplatePreview({
  template,
  className,
  showCaption = true,
  rounded = 'rounded-xl',
}) {
  const layout = useMemo(() => getLayout(template.layoutId), [template.layoutId])
  const { board } = layout
  const pad = template.frame?.pad ?? layout.defaults.pad
  const cap = template.frame?.cap ?? layout.defaults.cap
  const frameColor = template.frame?.color ?? layout.defaults.frameColor
  const radius = template.frame?.radius ?? layout.defaults.radius
  const adjust = useMemo(() => presetAdjust(template.preset || 'original'), [template.preset])
  const filter = filterCssPreview(adjust)
  const bg = backgroundCss(template.background)

  return (
    <div
      className={cn('relative w-full overflow-hidden', rounded, className)}
      style={{ aspectRatio: `${board.w} / ${board.h}`, background: bg }}
      aria-hidden="true"
    >
      {layout.slots.map((slot, index) => {
        const photoW = Math.max(4, slot.w - pad * 2)
        const photoH = Math.max(4, slot.h - pad * 2 - cap)
        return (
          <div
            key={`${template.id}-slot-${index}`}
            className="absolute overflow-hidden"
            style={{
              left: `${(slot.x / board.w) * 100}%`,
              top: `${(slot.y / board.h) * 100}%`,
              width: `${(slot.w / board.w) * 100}%`,
              height: `${(slot.h / board.h) * 100}%`,
              backgroundColor: frameColor,
              borderRadius: `${Math.max(2, radius * 0.6)}px`,
              boxShadow: '0 2px 6px rgba(41,37,33,0.16)',
            }}
          >
            <div
              className="absolute overflow-hidden"
              style={{
                left: `${(pad / slot.w) * 100}%`,
                top: `${(pad / slot.h) * 100}%`,
                width: `${(photoW / slot.w) * 100}%`,
                height: `${(photoH / slot.h) * 100}%`,
                background: photoGradient(template.accent, index),
                filter,
                borderRadius: `${Math.max(1, radius * 0.25)}px`,
              }}
            />
            {showCaption && cap > 0 ? (
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-center" style={{ height: `${(cap / slot.h) * 100}%` }}>
                <span
                  className="rounded-full"
                  style={{
                    width: `${Math.max(18, 34 - index * 2)}%`,
                    height: '8%',
                    backgroundColor: 'rgba(121,92,75,0.18)',
                  }}
                />
              </div>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}
