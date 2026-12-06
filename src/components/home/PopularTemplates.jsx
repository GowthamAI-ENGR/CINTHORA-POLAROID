import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { TEMPLATES } from '../../lib/templates'
import TemplateCard from '../gallery/TemplateCard'

export default function PopularTemplates() {
  const popular = TEMPLATES.slice(0, 4)
  return (
    <section className="bg-warmwhite/60 py-16">
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label">Start from a favourite</p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-dark sm:text-4xl">
              Popular templates
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-brown sm:text-base">
              Hand-picked layouts and palettes. Swap in your photos and make them yours.
            </p>
          </div>
          <Link
            to="/templates"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brown transition hover:text-dark"
          >
            View all templates <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {popular.map((template) => (
            <TemplateCard key={template.id} template={template} />
          ))}
        </div>
      </div>
    </section>
  )
}
