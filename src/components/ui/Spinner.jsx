import { Loader2 } from 'lucide-react'
import { cn } from '../../lib/utils'

export default function Spinner({ className, label }) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-2 py-6 text-brown', className)}>
      <Loader2 className="h-6 w-6 animate-spin" />
      {label ? <p className="text-xs">{label}</p> : null}
    </div>
  )
}
