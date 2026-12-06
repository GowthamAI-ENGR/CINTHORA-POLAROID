import { Link } from 'react-router-dom'
import { ArrowRight, LayoutTemplate, ShieldCheck, Sparkles, Star } from 'lucide-react'
import { buttonClasses } from '../ui/Button'
import SampleStrips from './SampleStrips'

const STATS = [
  { value: '14+', label: 'Layouts' },
  { value: '12', label: 'Filters' },
  { value: '50+', label: 'Stickers' },
  { value: '100%', label: 'Free' },
]

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-24 top-10 h-72 w-72 rounded-full bg-softpink/40 blur-3xl" />
        <div className="absolute -left-20 bottom-0 h-64 w-64 rounded-full bg-beige/70 blur-3xl" />
      </div>
      <div className="container-page grid items-center gap-12 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-beige bg-warmwhite/80 px-3 py-1.5 text-xs font-medium text-brown">
            <ShieldCheck className="h-3.5 w-3.5 text-[#5f7a5a]" />
            Free forever · No sign-up · Private by design
          </span>
          <h1 className="mt-5 font-serif text-4xl font-bold leading-[1.08] text-dark sm:text-5xl lg:text-6xl">
            Create Your Own
            <span className="relative mx-2 inline-block">
              <span className="relative z-10">Polaroid</span>
              <span className="absolute inset-x-0 bottom-1 -z-0 h-3 rounded-full bg-softpink/70" />
            </span>
            Memories
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-brown sm:text-lg">
            Turn your favourite photos into dreamy Polaroid strips, vintage collages and photo
            booth keepsakes. Design, decorate and download — all inside your browser.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link to="/editor" className={buttonClasses({ size: 'lg' })}>
              <Sparkles className="h-5 w-5" /> Start Creating
            </Link>
            <Link to="/templates" className={buttonClasses({ variant: 'outline', size: 'lg' })}>
              <LayoutTemplate className="h-5 w-5" /> Explore Templates
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            {STATS.map((stat) => (
              <div key={stat.label} className="flex items-baseline gap-1.5">
                <span className="font-serif text-xl font-semibold text-dark">{stat.value}</span>
                <span className="text-xs uppercase tracking-wide text-brown/70">{stat.label}</span>
              </div>
            ))}
          </div>
          <div className="mt-6 inline-flex items-center gap-2 text-xs text-brown/80">
            <span className="flex">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-[#D8A24A] text-[#D8A24A]" />
              ))}
            </span>
            Loved by memory makers everywhere
            <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </div>
        <SampleStrips />
      </div>
    </section>
  )
}
