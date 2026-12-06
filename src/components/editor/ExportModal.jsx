import { useEffect, useMemo, useState } from 'react'
import { Archive, FileImage, FileText, Image as ImageIcon, Loader2 } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Slider from '../ui/Slider'
import { DPI_OPTIONS, PAPER_OPTIONS, computePrintLayout, downloadImage, downloadPDF, downloadZIP, safeMultiplier } from '../../lib/export'
import { toast } from '../../store/toast'
import { cn } from '../../lib/utils'

const FORMATS = [
  { id: 'png', label: 'PNG', description: 'Lossless, best for sharing', icon: ImageIcon },
  { id: 'jpg', label: 'JPG', description: 'Smaller file size', icon: FileImage },
  { id: 'pdf', label: 'PDF', description: 'Print-ready page', icon: FileText },
  { id: 'zip', label: 'ZIP', description: 'Images + project data', icon: Archive },
]

export default function ExportModal({ open, onClose, canvas, name, doc, assets }) {
  const [format, setFormat] = useState('png')
  const [multiplier, setMultiplier] = useState(2)
  const [quality, setQuality] = useState(0.92)
  const [paperId, setPaperId] = useState('4x6')
  const [orientation, setOrientation] = useState('portrait')
  const [margin, setMargin] = useState(8)
  const [dpi, setDpi] = useState(300)
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    if (open) setExporting(false)
  }, [open])

  const boardW = canvas ? canvas.getWidth() : 800
  const boardH = canvas ? canvas.getHeight() : 1000
  const board = { w: boardW, h: boardH }
  const actualMultiplier = canvas ? safeMultiplier(canvas, multiplier) : multiplier
  const pixelW = Math.round(boardW * actualMultiplier)
  const pixelH = Math.round(boardH * actualMultiplier)
  const print = useMemo(
    () => computePrintLayout({ board: { w: boardW, h: boardH }, paperId, orientation, margin, dpi }),
    [boardW, boardH, paperId, orientation, margin, dpi],
  )

  const handleExport = async () => {
    if (!canvas) return
    setExporting(true)
    try {
      if (format === 'png' || format === 'jpg') {
        downloadImage(canvas, { format, multiplier, quality, name })
        toast.success(`Exported ${format.toUpperCase()}`, 'Check your downloads folder.')
      } else if (format === 'pdf') {
        downloadPDF(canvas, { paperId, orientation, margin, dpi, name })
        toast.success('Exported PDF', 'Your print-ready file is ready.')
      } else {
        await downloadZIP(canvas, {
          name,
          doc,
          assets,
          multiplier,
          quality,
          paperId,
          orientation,
          dpi,
          includePdf: true,
        })
        toast.success('Exported ZIP bundle', 'Images, PDF and project data included.')
      }
      onClose?.()
    } catch (err) {
      toast.error('Export failed', err?.message || 'Please try again.')
    } finally {
      setExporting(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Export your creation"
      subtitle="High-resolution files, generated entirely on your device."
      size="lg"
      footer={
        <div className="flex items-center justify-between gap-3">
          <p className="hidden text-[11px] text-brown/70 sm:block">
            {format === 'pdf' || format === 'zip'
              ? `${print.dpi} DPI · ${PAPER_OPTIONS.find((p) => p.id === paperId)?.label}`
              : `${pixelW} × ${pixelH} px`}
          </p>
          <div className="ml-auto flex gap-2">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleExport} loading={exporting}>
              {exporting ? 'Preparing…' : `Download ${format.toUpperCase()}`}
            </Button>
          </div>
        </div>
      }
    >
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {FORMATS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFormat(item.id)}
            className={cn(
              'flex flex-col items-start rounded-xl border p-3 text-left transition',
              format === item.id
                ? 'border-brown bg-cream/70 ring-2 ring-brown/20'
                : 'border-beige bg-warmwhite hover:border-brown/40',
            )}
          >
            <item.icon className="h-5 w-5 text-brown" />
            <span className="mt-2 text-sm font-semibold text-dark">{item.label}</span>
            <span className="mt-0.5 text-[10px] leading-tight text-brown/70">{item.description}</span>
          </button>
        ))}
      </div>

      {format === 'png' || format === 'jpg' ? (
        <div className="mt-5 space-y-4">
          <div>
            <p className="label mb-2">Resolution</p>
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMultiplier(m)}
                  className={cn(
                    'rounded-lg border px-2 py-2 text-center text-xs font-medium transition',
                    multiplier === m ? 'border-brown bg-cream' : 'border-beige bg-warmwhite text-brown hover:bg-cream',
                  )}
                >
                  {m}× <span className="block text-[10px] font-normal text-brown/60">{Math.round(board.w * safeMultiplier(canvas, m))}px</span>
                </button>
              ))}
            </div>
          </div>
          {format === 'jpg' ? (
            <Slider label="JPG quality" min={0.5} max={1} step={0.01} value={quality} onChange={setQuality} formatValue={(v) => `${Math.round(v * 100)}%`} />
          ) : null}
          <p className="rounded-lg bg-cream/60 px-3 py-2 text-[11px] leading-relaxed text-brown">
            Output size {pixelW} × {pixelH} px. Selection handles and editor chrome are never
            included.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <div>
            <p className="label mb-2">Paper size</p>
            <div className="grid grid-cols-3 gap-2">
              {PAPER_OPTIONS.map((paper) => (
                <button
                  key={paper.id}
                  type="button"
                  onClick={() => setPaperId(paper.id)}
                  className={cn(
                    'rounded-lg border px-2 py-2 text-center text-xs font-medium transition',
                    paperId === paper.id ? 'border-brown bg-cream' : 'border-beige bg-warmwhite text-brown hover:bg-cream',
                  )}
                >
                  {paper.id === 'a4' ? 'A4' : paper.id.replace('x', ' × ')}
                  <span className="block text-[10px] font-normal text-brown/60">
                    {paper.w} × {paper.h} mm
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="label mb-2">Orientation</p>
              <div className="flex gap-1.5">
                {['portrait', 'landscape'].map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => setOrientation(o)}
                    className={cn(
                      'flex-1 rounded-lg border px-2 py-1.5 text-xs capitalize transition',
                      orientation === o ? 'border-brown bg-cream' : 'border-beige bg-warmwhite text-brown',
                    )}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="label mb-2">Print quality</p>
              <div className="flex gap-1.5">
                {DPI_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setDpi(option)}
                    className={cn(
                      'flex-1 rounded-lg border px-2 py-1.5 text-xs transition',
                      dpi === option ? 'border-brown bg-cream' : 'border-beige bg-warmwhite text-brown',
                    )}
                  >
                    {option} DPI
                  </button>
                ))}
              </div>
            </div>
          </div>
          <Slider label="Page margin" min={0} max={30} step={1} value={margin} onChange={setMargin} suffix="mm" />
          <div className="rounded-lg bg-cream/60 px-3 py-2 text-[11px] leading-relaxed text-brown">
            Artwork will print at {Math.round(print.drawW)} × {Math.round(print.drawH)} mm, centred
            on {PAPER_OPTIONS.find((p) => p.id === paperId)?.label}.
          </div>
          {format === 'zip' ? (
            <div className="rounded-lg border border-beige bg-warmwhite px-3 py-2 text-[11px] leading-relaxed text-brown">
              ZIP includes PNG, JPG, PDF and <code className="rounded bg-cream px-1">project.json</code>{' '}
              with your editable document and referenced photos.
            </div>
          ) : null}
        </div>
      )}

      {exporting ? (
        <p className="mt-4 flex items-center gap-2 text-xs text-brown">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Rendering your artwork…
        </p>
      ) : null}
    </Modal>
  )
}
