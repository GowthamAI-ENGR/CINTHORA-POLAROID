import { Link } from 'react-router-dom'
import { Camera, Heart, Lock, Sparkles, Wand2 } from 'lucide-react'
import { buttonClasses } from '../components/ui/Button'

const VALUES = [
  {
    icon: Lock,
    title: 'Private by default',
    description:
      'Photos are read and processed inside your browser using canvas and IndexedDB. Nothing is uploaded, and there is no tracking pixel in sight.',
  },
  {
    icon: Heart,
    title: 'Free and open-hearted',
    description:
      'No paywalls, credits or upsells. Every layout, filter and export is available to everyone, whether you make one strip or a hundred.',
  },
  {
    icon: Wand2,
    title: 'Thoughtfully designed',
    description:
      'A soft vintage-inspired palette, real editing tools and gentle animations — made to feel like a cosy desktop studio.',
  },
]

export default function About() {
  return (
    <div className="container-page py-12">
      <div className="mx-auto max-w-3xl text-center">
        <p className="label">About the studio</p>
        <h1 className="mt-2 font-serif text-4xl font-bold text-dark sm:text-5xl">
          A little studio for big memories
        </h1>
        <p className="mt-4 text-base leading-relaxed text-brown sm:text-lg">
          CINTHORA was built for the moments that deserve more than a camera roll. The
          slightly blurry road trip, the birthday booth, the quiet Sunday with friends — turn them
          into keepsakes you can print, pin up or tuck into a journal.
        </p>
        <p className="mt-3 font-hand text-2xl text-brown">Capture moments. Keep them forever.</p>
      </div>

      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {VALUES.map((value) => (
          <div key={value.title} className="surface p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-softpink/40 text-brown">
              <value.icon className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-serif text-lg font-semibold text-dark">{value.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-brown">{value.description}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 grid gap-8 rounded-3xl bg-warmwhite/70 p-6 shadow-card sm:p-10 lg:grid-cols-2">
        <div>
          <p className="label">What you can create</p>
          <h2 className="mt-2 font-serif text-2xl font-bold text-dark sm:text-3xl">
            Strips, collages & scrapbook pages
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-brown">
            {[
              'Single Polaroids and 2–8 photo strips, vertical or horizontal',
              'Grids and nine-photo collages for a full wall of memories',
              'Freestyle scrapbook pages with stickers, washi tape and captions',
              'Webcam photo booth sessions with countdown and multi-shot capture',
              'Print-ready PDFs on A4, 4×6 and 5×7 paper',
            ].map((item) => (
              <li key={item} className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-softpink" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="label">How it works under the hood</p>
          <h2 className="mt-2 font-serif text-2xl font-bold text-dark sm:text-3xl">
            Your browser is the darkroom
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-brown">
            Editing is powered by an interactive HTML canvas. Image filters, crops and adjustments
            run locally. Projects are stored in your browser&apos;s IndexedDB database, so you can close
            the tab and come back later on the same device.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-brown">
            To share a memory, export a PNG, JPG or PDF and send the file. Because projects contain
            personal photos, they intentionally don&apos;t have public links.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1.5 text-xs text-brown">
              <Camera className="h-3.5 w-3.5" /> Local processing
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1.5 text-xs text-brown">
              <Lock className="h-3.5 w-3.5" /> No accounts
            </span>
          </div>
        </div>
      </div>

      <div className="mt-12 rounded-3xl bg-dark px-6 py-10 text-center sm:px-10">
        <h2 className="font-serif text-3xl font-bold text-warmwhite">Make your first strip</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-cream/80">
          Open the studio and see how quickly a few photos become something worth keeping.
        </p>
        <Link to="/editor" className={buttonClasses({ variant: 'secondary', size: 'lg', className: 'mt-6' })}>
          <Sparkles className="h-5 w-5" /> Start Creating
        </Link>
      </div>
    </div>
  )
}
