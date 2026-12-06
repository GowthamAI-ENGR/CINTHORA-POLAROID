import { Heart, Sparkles } from 'lucide-react'
import { cn } from '../../lib/utils'

const PHOTOS = [
  'linear-gradient(150deg, #E7C9B2 0%, #D9B8A0 45%, #B58E72 100%)',
  'linear-gradient(150deg, #CBD8C4 0%, #B7C8B2 50%, #8C9E86 100%)',
  'linear-gradient(150deg, #E8C8D2 0%, #D6B4C0 50%, #A98490 100%)',
  'linear-gradient(150deg, #E4D4BE 0%, #D2BE9F 50%, #A48C6D 100%)',
]

function MiniPhoto({ index = 0, className }) {
  return (
    <div className={cn('relative overflow-hidden rounded-[3px] bg-[#EFE4D3]', className)}>
      <div className="h-full w-full" style={{ background: PHOTOS[index % PHOTOS.length] }} />
      <div className="absolute inset-0 bg-[radial-gradient(80%_60%_at_20%_10%,rgba(255,253,249,0.6),rgba(255,253,249,0))]" />
    </div>
  )
}

function MiniPolaroid({ photos = 1, caption = 'summer memories', rotate = 0, className, accent }) {
  return (
    <div
      className={cn(
        'relative rounded-[6px] bg-warmwhite p-2.5 pb-0 shadow-polaroid ring-1 ring-dark/5',
        className,
      )}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <div className="flex flex-col gap-1.5">
        {Array.from({ length: photos }).map((_, i) => (
          <MiniPhoto key={i} index={photos + i} className="aspect-square w-full" />
        ))}
      </div>
      <div className="flex items-center justify-center py-2">
        <span className="font-hand text-[13px] text-brown/80">{caption}</span>
      </div>
      {accent ? (
        <span
          className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full"
          style={{ backgroundColor: accent }}
        >
          <Heart className="h-3 w-3 text-warmwhite" fill="currentColor" />
        </span>
      ) : null}
    </div>
  )
}

export default function SampleStrips({ className }) {
  return (
    <div className={cn('relative mx-auto w-full max-w-md', className)}>
      <div className="pointer-events-none absolute -left-6 -top-6 h-32 w-32 rounded-full bg-softpink/50 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-8 -right-4 h-40 w-40 rounded-full bg-beige/70 blur-2xl" />

      <div className="relative h-[430px] sm:h-[500px]">
        <div className="absolute left-0 top-10 w-[42%] animate-float [animation-delay:1.4s]">
          <MiniPolaroid photos={2} caption="film no. 02" rotate={-11} accent="#EBCFD0" />
        </div>
        <div className="absolute right-0 top-0 w-[40%] animate-float [animation-delay:0.8s]">
          <MiniPolaroid photos={1} caption="golden hour" rotate={9} />
        </div>
        <div className="absolute left-1/2 top-16 z-10 w-[50%] -translate-x-1/2 animate-float">
          <MiniPolaroid photos={3} caption="keep them forever" rotate={-3} accent="#D9E2D5" />
        </div>

        <div className="absolute bottom-2 right-2 z-20 flex items-center gap-1.5 rounded-full bg-warmwhite/90 px-3 py-1.5 text-[11px] font-medium text-brown shadow-card ring-1 ring-beige">
          <Sparkles className="h-3.5 w-3.5 text-[#B4838A]" />
          Made in seconds
        </div>
      </div>
    </div>
  )
}
