import { useEffect, useRef, useState } from 'react'
import { Camera, Check, FlipHorizontal2, Loader2, RefreshCw, Trash2, Video } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { captureFrame, listCameras, startWebcam, stopStream } from '../../lib/webcam'
import { cn } from '../../lib/utils'
import { toast } from '../../store/toast'

const SHOT_OPTIONS = [1, 3, 4, 6]

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export default function WebcamModal({ open, onClose, onCapture }) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const cancelledRef = useRef(false)
  const busyRef = useRef(false)

  const [cameras, setCameras] = useState([])
  const [deviceId, setDeviceId] = useState('')
  const [ready, setReady] = useState(false)
  const [error, setError] = useState(null)
  const [starting, setStarting] = useState(false)
  const [mirror, setMirror] = useState(true)
  const [shots, setShots] = useState(4)
  const [countdown, setCountdown] = useState(null)
  const [busy, setBusy] = useState(false)
  const [captures, setCaptures] = useState([])

  const stopCamera = () => {
    stopStream(streamRef.current)
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setReady(false)
  }

  const startCamera = async (id) => {
    cancelledRef.current = false
    setError(null)
    setStarting(true)
    stopCamera()
    try {
      const stream = await startWebcam({ deviceId: id || undefined })
      if (cancelledRef.current) {
        stopStream(stream)
        return
      }
      streamRef.current = stream
      const video = videoRef.current
      if (video) {
        video.srcObject = stream
        video.muted = true
        await video.play().catch(() => {})
      }
      setReady(true)
      const cams = await listCameras()
      setCameras(cams)
      if (!id && cams[0]?.deviceId) setDeviceId(cams[0].deviceId)
    } catch (err) {
      setError(err?.message || 'Could not start the camera.')
    } finally {
      setStarting(false)
    }
  }

  useEffect(() => {
    if (!open) return undefined
    setCaptures([])
    setCountdown(null)
    busyRef.current = false
    setBusy(false)
    startCamera('')
    const video = videoRef.current
    return () => {
      cancelledRef.current = true
      stopStream(streamRef.current)
      streamRef.current = null
      if (video) video.srcObject = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const takeShot = () => {
    if (!videoRef.current) throw new Error('Camera is not ready yet.')
    const shot = captureFrame(videoRef.current, { mirror })
    setCaptures((prev) => [...prev, { ...shot, id: `capture_${Date.now()}_${prev.length}` }])
  }

  const runSequence = async () => {
    if (!ready || busyRef.current) return
    busyRef.current = true
    setBusy(true)
    for (let i = 0; i < shots; i += 1) {
      if (cancelledRef.current) break
      for (let s = 3; s >= 1; s -= 1) {
        if (cancelledRef.current) break
        setCountdown(s)
        await sleep(650)
      }
      if (cancelledRef.current) break
      setCountdown('smile')
      await sleep(300)
      try {
        takeShot()
      } catch (err) {
        setError(err?.message || 'Could not capture a photo.')
        break
      }
      setCountdown(null)
      await sleep(620)
    }
    busyRef.current = false
    setBusy(false)
    setCountdown(null)
  }

  const handleSingle = () => {
    if (!ready) return
    try {
      takeShot()
    } catch (err) {
      setError(err?.message || 'Could not capture a photo.')
    }
  }

  const removeCapture = (id) => setCaptures((prev) => prev.filter((c) => c.id !== id))

  const addToStrip = () => {
    if (!captures.length) return
    onCapture?.(captures.map(({ id: _id, ...rest }) => rest))
    toast.success('Photos added', `${captures.length} photo booth shot${captures.length === 1 ? '' : 's'} added to your board.`)
    setCaptures([])
    onClose?.()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Photo booth"
      subtitle="Grant camera access, pick a countdown and capture a set of memories."
      size="lg"
      footer={
        <div className="flex items-center justify-between gap-3">
          <p className="hidden text-[11px] text-brown/70 sm:block">
            {captures.length} shot{captures.length === 1 ? '' : 's'} ready
          </p>
          <div className="ml-auto flex gap-2">
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
            <Button icon={Check} onClick={addToStrip} disabled={!captures.length}>
              Add to strip
            </Button>
          </div>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-[1.2fr_0.8fr]">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-xl bg-dark">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={cn('h-full w-full object-cover', mirror ? 'scale-x-[-1]' : '')}
            />
            {!ready ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-dark/70 text-warmwhite">
                {starting ? (
                  <Loader2 className="h-7 w-7 animate-spin" />
                ) : (
                  <Video className="h-7 w-7" />
                )}
                <p className="text-xs">{starting ? 'Starting camera…' : 'Camera preview'}</p>
              </div>
            ) : null}
            {countdown !== null ? (
              <div className="absolute inset-0 flex items-center justify-center bg-dark/40">
                <span className="font-serif text-7xl font-bold text-warmwhite drop-shadow">
                  {countdown === 'smile' ? 'Smile!' : countdown}
                </span>
              </div>
            ) : null}
            {busy ? (
              <div className="absolute inset-x-0 bottom-0 h-1 overflow-hidden bg-dark/50">
                <div className="h-full w-1/3 animate-pulse bg-softpink" />
              </div>
            ) : null}
          </div>

          {error ? (
            <div className="mt-3 rounded-lg border border-[#e7cfc9] bg-[#faf1ef] px-3 py-2 text-xs text-brown">
              <p className="font-medium text-[#B4554E]">Camera unavailable</p>
              <p className="mt-1">{error}</p>
              <Button size="xs" variant="outline" icon={RefreshCw} className="mt-2" onClick={() => startCamera(deviceId)}>
                Try again
              </Button>
            </div>
          ) : (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button icon={Camera} onClick={runSequence} loading={busy} disabled={!ready}>
                Start countdown
              </Button>
              <Button variant="outline" onClick={handleSingle} disabled={!ready || busy}>
                Take one
              </Button>
              <button
                type="button"
                onClick={() => setMirror((v) => !v)}
                className={cn(
                  'inline-flex h-11 items-center gap-1.5 rounded-xl border px-3 text-sm transition',
                  mirror ? 'border-brown bg-cream text-dark' : 'border-beige text-brown',
                )}
              >
                <FlipHorizontal2 className="h-4 w-4" /> Mirror
              </button>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div>
            <p className="label mb-1.5">Number of shots</p>
            <div className="grid grid-cols-4 gap-1.5">
              {SHOT_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setShots(option)}
                  disabled={busy}
                  className={cn(
                    'rounded-lg border py-1.5 text-sm font-medium transition',
                    shots === option ? 'border-brown bg-cream text-dark' : 'border-beige text-brown hover:bg-cream',
                  )}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          {cameras.length > 1 ? (
            <label className="block">
              <span className="label">Camera</span>
              <select
                className="input-base mt-1.5"
                value={deviceId}
                onChange={(e) => {
                  setDeviceId(e.target.value)
                  startCamera(e.target.value)
                }}
                disabled={busy}
              >
                {cameras.map((cam, index) => (
                  <option key={cam.deviceId || index} value={cam.deviceId}>
                    {cam.label || `Camera ${index + 1}`}
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <p className="label">Captured shots</p>
              <span className="text-[11px] text-brown/60">{captures.length}</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {captures.map((capture) => (
                <div key={capture.id} className="group relative overflow-hidden rounded-lg bg-beige/40">
                  <img src={capture.dataURL} alt="Captured" className="aspect-square w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeCapture(capture.id)}
                    aria-label="Remove capture"
                    className="absolute right-1 top-1 rounded-full bg-dark/60 p-1 text-warmwhite opacity-0 transition group-hover:opacity-100"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
              {!captures.length ? (
                <p className="col-span-3 rounded-lg bg-cream/60 px-3 py-4 text-center text-[11px] text-brown/70">
                  Captured photos appear here before you add them.
                </p>
              ) : null}
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-brown/70">
            Camera frames are processed locally. Nothing is uploaded or recorded. If the preview is
            blank, check your browser&apos;s camera permission for this site.
          </p>
        </div>
      </div>
    </Modal>
  )
}
