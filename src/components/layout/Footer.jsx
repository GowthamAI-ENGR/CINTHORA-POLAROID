import { Link } from 'react-router-dom'
import { Heart, Shield, Camera } from 'lucide-react'
import Logo from './Logo'

const COLUMNS = [
  {
    title: 'Create',
    links: [
      { to: '/editor', label: 'Photo Studio' },
      { to: '/templates', label: 'Template Gallery' },
      { to: '/collage', label: 'Collage Maker' },
    ],
  },
  {
    title: 'Your work',
    links: [
      { to: '/creations', label: 'My Creations' },
      { to: '/editor', label: 'New Project' },
    ],
  },
  {
    title: 'Learn',
    links: [
      { to: '/about', label: 'About' },
      { to: '/faq', label: 'FAQ' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-beige/70 bg-warmwhite/70">
      <div className="container-page py-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-brown">
              Create beautiful instant photo strips, vintage collages and photo booth memories.
              Always free, always private.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-[11px] text-brown/80">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-2.5 py-1">
                <Shield className="h-3.5 w-3.5" /> Photos stay on your device
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-2.5 py-1">
                <Camera className="h-3.5 w-3.5" /> No sign-up needed
              </span>
            </div>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="label">{col.title}</h3>
              <ul className="mt-3 space-y-2">
                {col.links.map((link) => (
                  <li key={`${col.title}-${link.label}`}>
                    <Link
                      to={link.to}
                      className="text-sm text-brown transition hover:text-dark"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-beige/60 pt-6 text-xs text-brown/70 sm:flex-row sm:items-center sm:justify-between">
          <p className="inline-flex items-center gap-1.5">
            <Heart className="h-3.5 w-3.5 text-softpink" /> Made for memories · CINTHORA
          </p>
          <p>Capture moments. Keep them forever.</p>
        </div>
      </div>
    </footer>
  )
}
