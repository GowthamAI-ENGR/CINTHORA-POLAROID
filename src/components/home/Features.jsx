import {
  Camera,
  Download,
  LayoutTemplate,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sticker,
  Wand2,
} from 'lucide-react'

const FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Private by design',
    description: 'Your photos never leave your device. Everything is processed right in your browser.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Real editing controls',
    description: 'Adjust brightness, contrast, warmth, grain, vignette and more with live previews.',
  },
  {
    icon: Wand2,
    title: 'Vintage filters',
    description: 'One-tap looks from sepia and film to dreamy pastels and moody cinema.',
  },
  {
    icon: Sticker,
    title: 'Stickers & decorations',
    description: 'Hearts, bows, butterflies, washi tape and vintage stamps to finish every frame.',
  },
  {
    icon: LayoutTemplate,
    title: 'Flexible layouts',
    description: 'From a single Polaroid to eight-photo strips and nine-photo collages.',
  },
  {
    icon: Camera,
    title: 'Photo booth',
    description: 'Take a live webcam session with a countdown and add the shots to your strip.',
  },
  {
    icon: Download,
    title: 'Print-ready exports',
    description: 'Download PNG, JPG, PDF or ZIP at high resolution for real photo printing.',
  },
  {
    icon: Smartphone,
    title: 'Works on mobile',
    description: 'A touch-friendly editor with pinch gestures and drawers that fit small screens.',
  },
]

export default function Features() {
  return (
    <section className="container-page py-16">
      <div className="mx-auto max-w-2xl text-center">
        <p className="label">Why Cinthora</p>
        <h2 className="mt-2 font-serif text-3xl font-bold text-dark sm:text-4xl">
          Everything you need to make it memorable
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-brown sm:text-base">
          A complete little photo studio, thoughtfully built for slow afternoons and special days.
        </p>
      </div>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((feature) => (
          <div
            key={feature.title}
            className="group rounded-2xl border border-beige/70 bg-warmwhite p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-soft"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-softpink/40 text-brown transition group-hover:bg-softpink/70">
              <feature.icon className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-serif text-lg font-semibold text-dark">{feature.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-brown">{feature.description}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
