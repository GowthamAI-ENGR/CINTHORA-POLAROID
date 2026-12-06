import { cn } from '../../lib/utils'

export default function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-beige bg-warmwhite/70 px-6 py-12 text-center',
        className,
      )}
    >
      {Icon ? (
        <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-softpink/50 text-brown">
          <Icon className="h-6 w-6" />
        </span>
      ) : null}
      <h3 className="font-serif text-lg font-semibold text-dark">{title}</h3>
      {description ? <p className="mt-1.5 max-w-sm text-sm text-brown">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  )
}
