import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cn } from '../../lib/utils'

export default function Drawer({
  open,
  onClose,
  title,
  subtitle,
  side = 'left',
  children,
  footer,
  widthClass = 'w-[min(92vw,380px)]',
}) {
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open || typeof document === 'undefined') return null

  return createPortal(
    <div className="fixed inset-0 z-[850]">
      <div
        className="absolute inset-0 bg-dark/40 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title || 'Panel'}
        className={cn(
          'absolute top-0 flex h-full flex-col bg-warmwhite shadow-soft',
          side === 'left' ? 'left-0 animate-[fade-in_0.2s_ease]' : 'right-0',
          widthClass,
        )}
      >
        <div className="flex items-start justify-between gap-3 border-b border-beige/70 px-4 py-4">
          <div>
            {title ? <h2 className="font-serif text-lg font-semibold text-dark">{title}</h2> : null}
            {subtitle ? <p className="mt-0.5 text-xs text-brown">{subtitle}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="rounded-full p-2 text-brown/70 transition hover:bg-beige/60 hover:text-brown"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="scroll-thin flex-1 overflow-y-auto px-4 py-4">{children}</div>
        {footer ? <div className="border-t border-beige/70 px-4 py-3">{footer}</div> : null}
      </aside>
    </div>,
    document.body,
  )
}
