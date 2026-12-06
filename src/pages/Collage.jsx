import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Grid3x3, ImagePlus, LayoutGrid, Minus, Plus, Trash2, Upload } from 'lucide-react'
import Button from '../components/ui/Button'
import { polishFiles, processImageFile, ACCEPT_STRING } from '../lib/image'
import { putAssets } from '../lib/db'
import { uid, cn } from '../lib/utils'
import { useToastStore, toast } from '../store/toast'
import { SOLID_COLORS } from '../lib/backgrounds'

const FRAME_COLORS = ['#FFFDF9', '#F7F1E8', '#292521', '#EBCFD0', '#795C4B']

const PRESETS = [
  { id: '2x2', rows: 2, cols: 2, label: '2 × 2' },
  { id: '3x2', rows: 3, cols: 2, label: '3 × 2' },
  { id: '2x3', rows: 2, cols: 3, label: '2 × 3' },
  { id: '3x3', rows: 3, cols: 3, label: '3 × 3' },
]

function StepButton({ children, onClick, disabled, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="flex h-8 w-8 items-center justify-center rounded-lg border border-beige bg-warmwhite text-brown transition hover:bg-cream disabled:opacity-40"
    >
      {children}
    </button>
  )
}

export default function Collage() {
  const navigate = useNavigate()
  const push = useToastStore((s) => s.add)
  const [rows, setRows] = useState(2)
  const [cols, setCols] = useState(2)
  const [photos, setPhotos] = useState([])
  const [frameColor, setFrameColor] = useState('#FFFDF9')
  const [bgColor, setBgColor] = useState('#F7F1E8')
  const [loading, setLoading] = useState(false)
  const [creating, setCreating] = useState(false)

  const slots = rows * cols

  const handleFiles = async (fileList) => {
    const files = polishFiles(fileList)
    if (!files.length) return
    setLoading(true)
    try {
      const processed = []
      for (const file of files) {
        try {
          const data = await processImageFile(file)
          processed.push({ ...data, id: uid('asset') })
        } catch (err) {
          push({ type: 'error', title: 'Could not add photo', description: err.message })
        }
      }
      setPhotos((prev) => [...prev, ...processed].slice(0, 16))
    } finally {
      setLoading(false)
    }
  }

  const removePhoto = (id) => setPhotos((prev) => prev.filter((p) => p.id !== id))

  const createCollage = async () => {
    if (!photos.length) {
      toast.error('Add some photos first', 'Choose at least one image for your collage.')
      return
    }
    setCreating(true)
    try {
      const assets = photos.map((p) => ({
        id: p.id,
        dataURL: p.dataURL,
        width: p.width,
        height: p.height,
        name: p.name,
      }))
      await putAssets(assets)
      navigate('/editor?layout=custom', {
        state: {
          layoutId: 'custom',
          rows,
          cols,
          assetIds: assets.map((a) => a.id),
          backgroundColor: bgColor,
          frameColor,
        },
      })
    } catch {
      toast.error('Could not start collage', 'Please try again.')
      setCreating(false)
    }
  }

  return (
    <div className="container-page py-12">
      <div className="max-w-2xl">
        <p className="label">Collage Maker</p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-dark sm:text-4xl">
          Build a grid of little moments
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-brown sm:text-base">
          Choose a grid, add your photos and fine-tune everything in the studio. Perfect for
          scrapbooks, mood boards and gift prints.
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="surface p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-dark">
            <LayoutGrid className="h-4 w-4" /> Grid size
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setRows(preset.rows)
                  setCols(preset.cols)
                }}
                className={cn(
                  'rounded-lg border px-3 py-2 text-sm font-medium transition',
                  rows === preset.rows && cols === preset.cols
                    ? 'border-dark bg-dark text-warmwhite'
                    : 'border-beige bg-warmwhite text-brown hover:bg-cream',
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-medium text-brown">Rows</p>
              <div className="mt-1.5 flex items-center gap-2">
                <StepButton label="Fewer rows" disabled={rows <= 1} onClick={() => setRows((r) => Math.max(1, r - 1))}>
                  <Minus className="h-4 w-4" />
                </StepButton>
                <span className="w-8 text-center text-sm font-semibold text-dark">{rows}</span>
                <StepButton label="More rows" disabled={rows >= 4} onClick={() => setRows((r) => Math.min(4, r + 1))}>
                  <Plus className="h-4 w-4" />
                </StepButton>
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-brown">Columns</p>
              <div className="mt-1.5 flex items-center gap-2">
                <StepButton label="Fewer columns" disabled={cols <= 1} onClick={() => setCols((c) => Math.max(1, c - 1))}>
                  <Minus className="h-4 w-4" />
                </StepButton>
                <span className="w-8 text-center text-sm font-semibold text-dark">{cols}</span>
                <StepButton label="More columns" disabled={cols >= 4} onClick={() => setCols((c) => Math.min(4, c + 1))}>
                  <Plus className="h-4 w-4" />
                </StepButton>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-brown">Frame color</p>
              <div className="mt-2 flex gap-1.5">
                {FRAME_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    aria-label={`Frame ${color}`}
                    onClick={() => setFrameColor(color)}
                    className={cn(
                      'h-8 w-8 rounded-full border border-dark/10 transition',
                      frameColor === color ? 'ring-2 ring-brown ring-offset-2' : '',
                    )}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-brown">Background</p>
              <div className="mt-2 flex gap-1.5">
                {SOLID_COLORS.slice(0, 6).map((color) => (
                  <button
                    key={color}
                    type="button"
                    aria-label={`Background ${color}`}
                    onClick={() => setBgColor(color)}
                    className={cn(
                      'h-8 w-8 rounded-full border border-dark/10 transition',
                      bgColor === color ? 'ring-2 ring-brown ring-offset-2' : '',
                    )}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div
            className="mt-6 grid gap-2 rounded-xl p-3"
            style={{
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
              backgroundColor: bgColor,
            }}
          >
            {Array.from({ length: slots }).map((_, index) => {
              const photo = photos[index]
              return (
                <div key={index} className="relative overflow-hidden rounded-[3px] bg-warmwhite/70 aspect-square" style={{ padding: 3 }}>
                  <div className="h-full w-full overflow-hidden rounded-[2px]" style={{ backgroundColor: frameColor }}>
                    {photo ? (
                      <img src={photo.dataURL} alt={photo.name} className="h-full w-full object-cover" />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center bg-beige/60 text-[10px] text-brown/60">
                        <ImagePlus className="h-4 w-4" />
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-brown">
              {photos.length} photo{photos.length === 1 ? '' : 's'} added · {slots} slot
              {slots === 1 ? '' : 's'}
            </p>
            <Button onClick={createCollage} loading={creating} icon={ArrowRight}>
              Create Collage
            </Button>
          </div>
        </div>

        <div className="surface flex flex-col p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-dark">
            <Grid3x3 className="h-4 w-4" /> Your photos
          </div>
          <label className="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-brown/30 bg-cream/60 px-4 py-6 text-center transition hover:bg-cream">
            <Upload className="h-5 w-5 text-brown" />
            <span className="mt-2 text-sm font-medium text-dark">Upload photos</span>
            <span className="mt-0.5 text-xs text-brown">JPG, PNG or WebP</span>
            <input
              type="file"
              accept={ACCEPT_STRING}
              multiple
              className="sr-only"
              onChange={(e) => {
                handleFiles(e.target.files)
                e.target.value = ''
              }}
            />
          </label>
          {loading ? <p className="mt-3 text-xs text-brown">Preparing photos…</p> : null}
          <div className="scroll-thin mt-4 grid max-h-72 grid-cols-3 gap-2 overflow-y-auto">
            {photos.map((photo) => (
              <div key={photo.id} className="group relative overflow-hidden rounded-lg bg-beige/40">
                <img src={photo.dataURL} alt={photo.name} className="aspect-square w-full object-cover" />
                <button
                  type="button"
                  onClick={() => removePhoto(photo.id)}
                  aria-label={`Remove ${photo.name}`}
                  className="absolute right-1 top-1 rounded-full bg-dark/60 p-1 text-warmwhite opacity-0 transition group-hover:opacity-100"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}
            {!photos.length ? (
              <p className="col-span-3 rounded-lg bg-cream/60 px-3 py-6 text-center text-xs text-brown/70">
                Photos you add will appear here.
              </p>
            ) : null}
          </div>
          <p className="mt-auto pt-4 text-[11px] leading-relaxed text-brown/70">
            Photos are processed locally and never uploaded. Empty slots can be filled later in the
            studio.
          </p>
        </div>
      </div>
    </div>
  )
}
