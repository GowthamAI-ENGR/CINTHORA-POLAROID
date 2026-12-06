import { useEffect, useRef, useState } from 'react'
import { ImagePlus } from 'lucide-react'
import { makeCanvas } from '../../lib/engine'
import { cn } from '../../lib/utils'
import { polishFiles } from '../../lib/image'

export default function CanvasStage({ board, onCanvasReady, onDropFiles, children, className }) {
  const containerRef = useRef(null)
  const canvasElRef = useRef(null)
  const canvasRef = useRef(null)
  const readyRef = useRef(onCanvasReady)
  readyRef.current = onCanvasReady
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [dragOver, setDragOver] = useState(false)

  useEffect(() => {
    if (!canvasElRef.current) return undefined
    const canvas = makeCanvas(canvasElRef.current)
    canvasRef.current = canvas
    readyRef.current?.(canvas)
    return () => {
      canvasRef.current = null
      try {
        canvas.dispose()
      } catch {
        // ignore
      }
    }
  }, [])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return undefined
    const measure = () => {
      const rect = el.getBoundingClientRect()
      setSize({ w: rect.width, h: rect.height })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  const padding = size.w < 480 ? 12 : 28
  const scale = board
    ? Math.max(
        0.05,
        Math.min((size.w - padding * 2) / board.w, (size.h - padding * 2) / board.h),
      )
    : 1
  const displayW = board ? Math.round(board.w * scale) : 0
  const displayH = board ? Math.round(board.h * scale) : 0

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !board) return
    const w = `${displayW}px`
    const h = `${displayH}px`
    if (canvas.wrapperEl) {
      canvas.wrapperEl.style.width = w
      canvas.wrapperEl.style.height = h
    }
    const layers = [canvas.lowerCanvasEl, canvas.upperCanvasEl]
    layers.forEach((el) => {
      if (!el) return
      el.style.width = '100%'
      el.style.height = '100%'
    })
  }, [displayW, displayH, board])

  const handleDrop = (event) => {
    event.preventDefault()
    setDragOver(false)
    const files = polishFiles(event.dataTransfer?.files)
    if (files.length) onDropFiles?.(files)
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative flex min-h-0 flex-1 items-center justify-center overflow-hidden',
        className,
      )}
      onDragOver={(e) => {
        if (e.dataTransfer?.types?.includes('Files')) {
          e.preventDefault()
          setDragOver(true)
        }
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setDragOver(false)
      }}
      onDrop={handleDrop}
    >
      <div
        className="canvas-wrap relative overflow-hidden rounded-md shadow-polaroid"
        style={{ width: displayW || undefined, height: displayH || undefined }}
      >
        <canvas ref={canvasElRef} />
      </div>

      {dragOver ? (
        <div className="pointer-events-none absolute inset-3 z-20 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-brown/50 bg-warmwhite/85 text-center backdrop-blur-sm">
          <ImagePlus className="h-8 w-8 text-brown" />
          <p className="mt-2 text-sm font-medium text-dark">Drop photos to add them</p>
          <p className="text-xs text-brown">JPG, PNG or WebP</p>
        </div>
      ) : null}

      {children}
    </div>
  )
}
