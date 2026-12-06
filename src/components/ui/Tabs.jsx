import { cn } from '../../lib/utils'

export default function Tabs({ items, value, onChange, className, size = 'md' }) {
  return (
    <div
      role="tablist"
      className={cn(
        'scroll-thin flex items-center gap-1 overflow-x-auto rounded-xl bg-beige/50 p-1',
        className,
      )}
    >
      {items.map((item) => {
        const Icon = item.icon
        const active = item.id === value
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange?.(item.id)}
            className={cn(
              'inline-flex shrink-0 items-center gap-1.5 rounded-lg font-medium transition',
              size === 'sm' ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-2 text-sm',
              active ? 'bg-warmwhite text-dark shadow-sm' : 'text-brown hover:text-dark',
            )}
          >
            {Icon ? <Icon className="h-3.5 w-3.5" /> : null}
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
