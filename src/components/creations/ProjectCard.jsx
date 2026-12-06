import { Copy, FolderOpen, Heart, ImageOff, Pencil, Trash2 } from 'lucide-react'
import { formatDateTime } from '../../lib/utils'
import { cn } from '../../lib/utils'

export default function ProjectCard({ project, onOpen, onDuplicate, onDelete, onRename, onFavorite }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-beige/70 bg-warmwhite shadow-card transition hover:-translate-y-0.5 hover:shadow-soft">
      <button
        type="button"
        onClick={() => onOpen(project)}
        className="relative flex aspect-[4/5] items-center justify-center overflow-hidden bg-cream/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-brown/30"
        aria-label={`Open ${project.name}`}
      >
        {project.thumbnail ? (
          <img
            src={project.thumbnail}
            alt={project.name}
            className="h-full w-full object-contain p-3 transition duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <span className="flex flex-col items-center gap-2 text-brown/50">
            <ImageOff className="h-7 w-7" />
            <span className="text-xs">No preview</span>
          </span>
        )}
        <span className="absolute inset-x-0 bottom-0 flex items-center justify-center bg-dark/50 py-2 text-xs font-medium text-warmwhite opacity-0 transition group-hover:opacity-100">
          <FolderOpen className="mr-1.5 h-3.5 w-3.5" /> Open project
        </span>
      </button>
      <div className="flex flex-1 flex-col p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate font-serif text-base font-semibold text-dark">{project.name}</h3>
            <p className="mt-0.5 text-[11px] text-brown/70">{formatDateTime(project.updatedAt)}</p>
          </div>
          <button
            type="button"
            onClick={() => onFavorite(project)}
            aria-label={project.favorite ? 'Remove from favorites' : 'Add to favorites'}
            aria-pressed={!!project.favorite}
            className={cn(
              'shrink-0 rounded-full p-1.5 transition',
              project.favorite ? 'text-[#B4554E]' : 'text-brown/50 hover:bg-cream hover:text-brown',
            )}
          >
            <Heart className={cn('h-4 w-4', project.favorite ? 'fill-current' : '')} />
          </button>
        </div>
        <div className="mt-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onOpen(project)}
            className="flex-1 rounded-lg bg-dark px-2 py-1.5 text-xs font-medium text-warmwhite transition hover:bg-brown"
          >
            Open
          </button>
          <button
            type="button"
            onClick={() => onRename(project)}
            aria-label={`Rename ${project.name}`}
            className="rounded-lg border border-beige p-1.5 text-brown transition hover:bg-cream"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDuplicate(project)}
            aria-label={`Duplicate ${project.name}`}
            className="rounded-lg border border-beige p-1.5 text-brown transition hover:bg-cream"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(project)}
            aria-label={`Delete ${project.name}`}
            className="rounded-lg border border-beige p-1.5 text-[#B4554E] transition hover:bg-[#f6e6e4]"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  )
}
