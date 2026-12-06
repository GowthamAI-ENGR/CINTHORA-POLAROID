import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Heart, Sparkles } from 'lucide-react'
import TemplatePreview from './TemplatePreview'
import { cn } from '../../lib/utils'
import { getFavoriteTemplates, toggleFavoriteTemplate } from '../../lib/favorites'

export default function TemplateCard({ template, onFavoriteChange, className }) {
  const navigate = useNavigate()
  const [favorite, setFavorite] = useState(() => getFavoriteTemplates().includes(template.id))

  const handleFavorite = (e) => {
    e.stopPropagation()
    e.preventDefault()
    const next = toggleFavoriteTemplate(template.id)
    setFavorite(next.includes(template.id))
    onFavoriteChange?.(next)
  }

  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-2xl border border-beige/70 bg-warmwhite p-3 shadow-card transition hover:-translate-y-0.5 hover:shadow-soft',
        className,
      )}
    >
      <button
        type="button"
        onClick={() => navigate(`/editor?template=${template.id}`)}
        className="block overflow-hidden rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-brown/30"
        aria-label={`Use ${template.name} template`}
      >
        <TemplatePreview template={template} />
      </button>
      <div className="mt-3 flex items-start justify-between gap-2 px-1">
        <div className="min-w-0">
          <h3 className="truncate font-serif text-base font-semibold text-dark">{template.name}</h3>
          <p className="mt-0.5 text-[11px] uppercase tracking-wide text-brown/70">{template.category}</p>
        </div>
        <button
          type="button"
          onClick={handleFavorite}
          aria-label={favorite ? `Remove ${template.name} from favorites` : `Add ${template.name} to favorites`}
          aria-pressed={favorite}
          className={cn(
            'shrink-0 rounded-full p-1.5 transition',
            favorite ? 'bg-softpink/60 text-[#B4554E]' : 'text-brown/50 hover:bg-cream hover:text-brown',
          )}
        >
          <Heart className={cn('h-4 w-4', favorite ? 'fill-current' : '')} />
        </button>
      </div>
      <button
        type="button"
        onClick={() => navigate(`/editor?template=${template.id}`)}
        className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-lg bg-cream px-3 py-2 text-xs font-medium text-dark transition group-hover:bg-dark group-hover:text-warmwhite"
      >
        <Sparkles className="h-3.5 w-3.5" /> Use template
      </button>
    </article>
  )
}
