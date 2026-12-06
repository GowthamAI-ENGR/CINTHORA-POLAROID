import { Link } from 'react-router-dom'
import { cn } from '../../lib/utils'

export default function Logo({ compact = false, className }) {
  return (
    <Link
      to="/"
      className={cn('group inline-flex shrink-0 items-center', className)}
      aria-label="Cinthora home"
    >
      <img
        src="/logo-sm.png"
        alt="Cinthora"
        width="320"
        height="198"
        className={cn(
          'w-auto rounded-md object-contain transition-transform duration-200 group-hover:scale-[1.03]',
          compact ? 'h-8' : 'h-9 sm:h-10',
        )}
      />
    </Link>
  )
}
