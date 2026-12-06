import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Spinner from '../ui/Spinner'
import { downloadDataURL } from '../../lib/utils'

export default function BeforeAfterModal({ open, onClose, before, after, loading, error, aspect, name }) {
  const [position, setPosition] = useState(50)

  useEffect(() => {
    if (open) setPosition(50)
  }, [open])

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Before & after"
      subtitle="Compare your original photos with the finished look."
      size="xl"
      bodyClassName="bg-[#211E1B]"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button
            icon={Download}
            disabled={!after}
            onClick={() => after && downloadDataURL(after, `${name || 'polaroid'}-edited.png`)}
          >
            Download edited PNG
          </Button>
        </div>
      }
    >
      {loading ? (
        <Spinner label="Rendering comparison…" className="py-16 text-cream" />
      ) : error ? (
        <p className="py-10 text-center text-sm text-softpink">{error}</p>
      ) : before && after ? (
        <div className="py-2">
          <div
            className="relative mx-auto w-full overflow-hidden rounded-md bg-[#2b2723]"
            style={{ aspectRatio: aspect || '4 / 5', maxWidth: 'min(100%, 520px)' }}
          >
            <img src={after} alt="Edited" className="absolute inset-0 h-full w-full object-contain" />
            <div
              className="absolute inset-0"
              style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
            >
              <img src={before} alt="Original" className="h-full w-full object-contain" />
            </div>
            <div
              className="pointer-events-none absolute inset-y-0 w-0.5 bg-warmwhite/80"
              style={{ left: `${position}%` }}
            >
              <span className="absolute left-1/2 top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-warmwhite bg-dark/60" />
            </div>
            <span className="absolute left-2 top-2 rounded bg-dark/60 px-2 py-0.5 text-[10px] font-medium text-warmwhite">
              Original
            </span>
            <span className="absolute right-2 top-2 rounded bg-dark/60 px-2 py-0.5 text-[10px] font-medium text-warmwhite">
              Edited
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={position}
            onChange={(e) => setPosition(Number(e.target.value))}
            aria-label="Comparison position"
            className="ps-range mx-auto mt-5 block max-w-md"
          />
        </div>
      ) : (
        <p className="py-10 text-center text-sm text-cream/70">No preview available.</p>
      )}
    </Modal>
  )
}
