import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { useToastStore } from '../../store/toast'
import { cn } from '../../lib/utils'

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
}

const STYLES = {
  success: 'border-sage/70 bg-warmwhite',
  error: 'border-[#d8a6a0]/70 bg-warmwhite',
  info: 'border-beige bg-warmwhite',
}

const ICON_STYLES = {
  success: 'text-[#5f7a5a]',
  error: 'text-[#b4554e]',
  info: 'text-brown',
}

export default function Toaster() {
  const toasts = useToastStore((s) => s.toasts)
  const remove = useToastStore((s) => s.remove)

  if (!toasts.length) return null

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[999] flex flex-col items-center gap-2 px-4">
      {toasts.map((t) => {
        const Icon = ICONS[t.type] || Info
        return (
          <div
            key={t.id}
            role="status"
            className={cn(
              'pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-xl border px-4 py-3 shadow-soft animate-pop-in',
              STYLES[t.type] || STYLES.info,
            )}
          >
            <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', ICON_STYLES[t.type] || ICON_STYLES.info)} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-dark">{t.title}</p>
              {t.description ? (
                <p className="mt-0.5 text-xs leading-relaxed text-brown">{t.description}</p>
              ) : null}
            </div>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => remove(t.id)}
              className="rounded-full p-1 text-brown/60 transition hover:bg-beige/60 hover:text-brown"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
