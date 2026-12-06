import { Link } from 'react-router-dom'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { FAQS } from '../../lib/faq'

export default function HomeFaq() {
  return (
    <section className="bg-warmwhite/60 py-16">
      <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="label">Good to know</p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-dark sm:text-4xl">
            Questions, answered
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-brown">
            Everything happens privately in your browser. Still curious? Visit the full FAQ.
          </p>
          <Link
            to="/faq"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-brown transition hover:text-dark"
          >
            Read the full FAQ <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="space-y-2.5">
          {FAQS.slice(0, 6).map((item, index) => (
            <details
              key={item.q}
              className="group rounded-xl border border-beige/70 bg-warmwhite px-4 py-3 open:shadow-card"
              open={index === 0}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-dark">
                {item.q}
                <ChevronDown className="h-4 w-4 shrink-0 text-brown transition group-open:rotate-180" />
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-brown">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
