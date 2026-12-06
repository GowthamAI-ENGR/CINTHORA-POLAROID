import { Link } from 'react-router-dom'
import { ChevronDown, HelpCircle, ShieldCheck, Sparkles } from 'lucide-react'
import { FAQS } from '../lib/faq'
import { buttonClasses } from '../components/ui/Button'

export default function FAQ() {
  return (
    <div className="container-page py-12">
      <div className="mx-auto max-w-2xl text-center">
        <p className="label">Frequently asked questions</p>
        <h1 className="mt-2 font-serif text-4xl font-bold text-dark sm:text-5xl">Need a hand?</h1>
        <p className="mt-3 text-sm leading-relaxed text-brown sm:text-base">
          Quick answers about saving, exporting, privacy and the photo booth. If something is still
          unclear, the studio is only a click away.
        </p>
      </div>

      <div className="mx-auto mt-10 grid max-w-4xl gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <div className="space-y-2.5">
          {FAQS.map((item, index) => (
            <details
              key={item.q}
              className="group rounded-xl border border-beige/70 bg-warmwhite px-4 py-3 open:shadow-card"
              open={index === 0}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-dark">
                <span className="flex items-start gap-2.5">
                  <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-brown/60" />
                  {item.q}
                </span>
                <ChevronDown className="h-4 w-4 shrink-0 text-brown transition group-open:rotate-180" />
              </summary>
              <p className="mt-2 pl-7 text-sm leading-relaxed text-brown">{item.a}</p>
            </details>
          ))}
        </div>
        <aside className="space-y-4">
          <div className="surface p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-softpink/50 text-brown">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <h2 className="mt-3 font-serif text-lg font-semibold text-dark">Your privacy matters</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-brown">
              Photos never leave your device. Projects live in this browser until you delete them or
              clear site data.
            </p>
          </div>
          <div className="rounded-2xl bg-dark p-5 text-warmwhite">
            <h2 className="font-serif text-lg font-semibold">Ready when you are</h2>
            <p className="mt-1.5 text-sm text-cream/80">
              Open the photo studio and make something worth keeping.
            </p>
            <Link
              to="/editor"
              className={buttonClasses({
                variant: 'secondary',
                size: 'sm',
                className: 'mt-4',
              })}
            >
              <Sparkles className="h-4 w-4" /> Start Creating
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
