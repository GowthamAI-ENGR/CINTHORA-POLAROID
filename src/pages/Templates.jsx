import { useMemo, useState } from 'react'
import { Heart, Search, SlidersHorizontal } from 'lucide-react'
import { TEMPLATES, TEMPLATE_CATEGORIES } from '../lib/templates'
import TemplateCard from '../components/gallery/TemplateCard'
import Tabs from '../components/ui/Tabs'
import EmptyState from '../components/ui/EmptyState'
import { getFavoriteTemplates } from '../lib/favorites'
import { cn } from '../lib/utils'

export default function Templates() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [favOnly, setFavOnly] = useState(false)
  const [favorites, setFavorites] = useState(() => getFavoriteTemplates())

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return TEMPLATES.filter((t) => {
      if (category !== 'All' && t.category !== category) return false
      if (favOnly && !favorites.includes(t.id)) return false
      if (!q) return true
      return (
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
      )
    })
  }, [query, category, favOnly, favorites])

  return (
    <div className="container-page py-12">
      <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <p className="label">Template Gallery</p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-dark sm:text-4xl">
            Find your perfect frame
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-brown sm:text-base">
            Choose a starting point, then add your photos, filters and little decorations.
            Everything is editable.
          </p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brown/60" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search templates"
              className="input-base pl-9"
              aria-label="Search templates"
            />
          </div>
          <button
            type="button"
            onClick={() => setFavOnly((v) => !v)}
            aria-pressed={favOnly}
            className={cn(
              'inline-flex h-10 items-center gap-2 rounded-xl border px-3 text-sm font-medium transition',
              favOnly
                ? 'border-softpink bg-softpink/40 text-dark'
                : 'border-beige bg-warmwhite text-brown hover:text-dark',
            )}
          >
            <Heart className={cn('h-4 w-4', favOnly ? 'fill-current text-[#B4554E]' : '')} />
            Favorites
          </button>
        </div>
      </div>

      <div className="mt-7 flex items-center gap-3 overflow-x-auto pb-1">
        <SlidersHorizontal className="h-4 w-4 shrink-0 text-brown/60" />
        <Tabs
          items={TEMPLATE_CATEGORIES.map((c) => ({ id: c, label: c }))}
          value={category}
          onChange={setCategory}
          size="sm"
          className="bg-transparent p-0"
        />
      </div>

      {filtered.length ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((template) => (
            <TemplateCard key={template.id} template={template} onFavoriteChange={setFavorites} />
          ))}
        </div>
      ) : (
        <div className="mt-8">
          <EmptyState
            icon={Search}
            title="No templates found"
            description="Try a different search term or clear the favorites filter."
            action={
              <button
                type="button"
                className="rounded-lg bg-dark px-4 py-2 text-sm font-medium text-warmwhite"
                onClick={() => {
                  setQuery('')
                  setCategory('All')
                  setFavOnly(false)
                }}
              >
                Clear filters
              </button>
            }
          />
        </div>
      )}
    </div>
  )
}
