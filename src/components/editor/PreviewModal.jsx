import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Spinner from '../ui/Spinner'
import { exportDataURL } from '../../lib/export'
import { downloadDataURL } from '../../lib/utils'

export default function PreviewModal({ open, onClose, canvas, name }) {
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!open || !canvas) return
    setError(null)
    setPreview(null)
    try {
      const result = exportDataURL(canvas, { format: 'png', multiplier: 2 })
      setPreview(result)
    } catch (err) {
      setError(err?.message || 'Could not render the preview.')
    }
  }, [open, canvas])

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Preview"
      subtitle="Exactly what your export will look like."
      size="xl"
      bodyClassName="bg-[#211E1B]"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button
            icon={Download}
            onClick={() => preview && downloadDataURL(preview.dataURL, `${name || 'polaroid'}.png`)}
            disabled={!preview}
          >
            Download PNG
          </Button>
        </div>
      }
    >
      <div className="flex min-h-[240px] items-center justify-center p-2">
        {error ? (
          <p className="text-sm text-softpink">{error}</p>
        ) : preview ? (
          <img
            src={preview.dataURL}
            alt="Export preview"
            className="max-h-[64vh] w-auto max-w-full rounded-sm shadow-polaroid"
          />
        ) : (
          <Spinner label="Rendering preview…" className="text-cream" />
        )}
      </div>
    </Modal>
  )
}
