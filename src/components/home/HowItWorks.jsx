import { Download, ImagePlus, SlidersHorizontal } from 'lucide-react'

const STEPS = [
  {
    icon: ImagePlus,
    title: 'Add your photos',
    description: 'Upload from your device, drag and drop, or capture a few shots with the webcam.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Design your strip',
    description: 'Pick a layout, choose a frame, apply a filter and sprinkle in stickers and captions.',
  },
  {
    icon: Download,
    title: 'Save & download',
    description: 'Export a crisp PNG, JPG, print-ready PDF or a ZIP bundle — or save it for later.',
  },
]

export default function HowItWorks() {
  return (
    <section className="container-page py-16">
      <div className="mx-auto max-w-2xl text-center">
        <p className="label">How it works</p>
        <h2 className="mt-2 font-serif text-3xl font-bold text-dark sm:text-4xl">
          Three little steps
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-brown sm:text-base">
          No tutorials needed. You&apos;ll be holding your first strip in a couple of minutes.
        </p>
      </div>
      <div className="relative mt-10 grid gap-5 md:grid-cols-3">
        <div className="pointer-events-none absolute left-[16%] right-[16%] top-12 hidden border-t border-dashed border-brown/20 md:block" />
        {STEPS.map((step, index) => (
          <div key={step.title} className="relative rounded-2xl border border-beige/70 bg-warmwhite p-6 text-center shadow-card">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-cream ring-1 ring-beige">
              <step.icon className="h-6 w-6 text-brown" />
            </span>
            <span className="mt-3 inline-block rounded-full bg-softpink/50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-brown">
              Step {index + 1}
            </span>
            <h3 className="mt-2 font-serif text-lg font-semibold text-dark">{step.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-brown">{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
