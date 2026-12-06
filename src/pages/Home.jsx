import { Link } from 'react-router-dom'
import { Download, Sparkles } from 'lucide-react'
import Hero from '../components/home/Hero'
import Features from '../components/home/Features'
import PopularTemplates from '../components/home/PopularTemplates'
import HowItWorks from '../components/home/HowItWorks'
import HomeFaq from '../components/home/HomeFaq'
import { buttonClasses } from '../components/ui/Button'

export default function Home() {
  return (
    <div>
      <Hero />
      <Features />
      <PopularTemplates />
      <HowItWorks />
      <HomeFaq />
      <section className="container-page py-16">
        <div className="relative overflow-hidden rounded-3xl bg-dark px-6 py-12 text-center shadow-soft sm:px-12">
          <div className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-softpink/20 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 -right-8 h-44 w-44 rounded-full bg-beige/10 blur-2xl" />
          <h2 className="relative font-serif text-3xl font-bold text-warmwhite sm:text-4xl">
            Ready to make a memory?
          </h2>
          <p className="relative mx-auto mt-3 max-w-xl text-sm leading-relaxed text-cream/80 sm:text-base">
            Open the studio, drop in your favourite photos and create something worth keeping.
          </p>
          <div className="relative mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/editor"
              className={buttonClasses({ variant: 'secondary', size: 'lg' })}
            >
              <Sparkles className="h-5 w-5" /> Start Creating
            </Link>
            <Link
              to="/templates"
              className={buttonClasses({
                size: 'lg',
                className: 'border border-warmwhite/30 bg-transparent text-warmwhite hover:bg-warmwhite/10',
              })}
            >
              <Download className="h-5 w-5" /> Browse Templates
            </Link>
          </div>
          <p className="relative mt-5 text-xs text-cream/60">
            No account · No uploads · Everything stays on your device
          </p>
        </div>
      </section>
    </div>
  )
}
