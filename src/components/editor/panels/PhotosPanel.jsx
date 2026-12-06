import { useRef } from 'react'
import { Camera, ImagePlus, Images, Loader2, Replace, Upload } from 'lucide-react'
import { ACCEPT_STRING } from '../../../lib/image'
import { cn } from '../../../lib/utils'

export default function PhotosPanel({
  assets,
  slotCount,
  filledCount,
  selectedSlot,
  onFiles,
  onAssign,
  onWebcam,
  loading,
}) {
  const inputRef = useRef(null)

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-beige/70 bg-cream/50 p-3 text-xs text-brown">
        <p className="flex items-center gap-1.5 font-medium text-dark">
          <Images className="h-3.5 w-3.5" /> {filledCount} of {slotCount} frames filled
        </p>
        <p className="mt-1 leading-relaxed">
          {selectedSlot
            ? 'New photos will fill the selected frame.'
            : 'New photos fill the next empty frame.'}
        </p>
      </div>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={loading}
        className="flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-brown/35 bg-warmwhite px-4 py-6 text-center transition hover:border-brown/60 hover:bg-cream/60 disabled:opacity-60"
      >
        {loading ? (
          <Loader2 className="h-6 w-6 animate-spin text-brown" />
        ) : (
          <Upload className="h-6 w-6 text-brown" />
        )}
        <span className="mt-2 text-sm font-medium text-dark">
          {loading ? 'Preparing photos…' : 'Upload photos'}
        </span>
        <span className="mt-0.5 text-[11px] text-brown">JPG, PNG or WebP · multiple allowed</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_STRING}
        multiple
        className="sr-only"
        onChange={(e) => {
          const files = Array.from(e.target.files || [])
          e.target.value = ''
          if (files.length) onFiles(files)
        }}
      />

      <button
        type="button"
        onClick={() => onWebcam?.()}
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-beige bg-warmwhite px-4 py-2.5 text-sm font-medium text-dark transition hover:border-brown/50 hover:bg-cream/60 disabled:opacity-60"
      >
        <Camera className="h-4 w-4 text-brown" /> Use camera
      </button>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="label">Project photos</p>
          <span className="text-[11px] text-brown/70">{assets.length}</span>
        </div>
        {assets.length ? (
          <div className="grid grid-cols-3 gap-2">
            {assets.map((asset) => (
              <button
                key={asset.id}
                type="button"
                onClick={() => onAssign(asset.id)}
                className="group relative aspect-square overflow-hidden rounded-lg border border-beige bg-beige/30 transition hover:ring-2 hover:ring-brown/40"
                title={`Use ${asset.name}`}
              >
                <img src={asset.dataURL} alt={asset.name} className="h-full w-full object-cover" loading="lazy" />
                <span className="absolute inset-0 flex items-center justify-center bg-dark/55 text-warmwhite opacity-0 transition group-hover:opacity-100">
                  <Replace className="h-4 w-4" />
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center rounded-xl bg-cream/50 px-4 py-6 text-center text-brown/70">
            <ImagePlus className="h-5 w-5" />
            <p className="mt-1.5 text-xs">Your uploaded photos will appear here.</p>
          </div>
        )}
      </div>

      <p className={cn('text-[11px] leading-relaxed text-brown/70')}>
        Tip: click a photo in your library to drop it into the selected frame. Drag a file onto the
        canvas to upload instantly.
      </p>
    </div>
  )
}
