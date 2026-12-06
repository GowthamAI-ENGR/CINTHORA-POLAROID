import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, Sparkles, X } from 'lucide-react'
import Logo from './Logo'
import { cn } from '../../lib/utils'

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/templates', label: 'Templates' },
  { to: '/collage', label: 'Collage' },
  { to: '/creations', label: 'My Creations' },
  { to: '/about', label: 'About' },
  { to: '/faq', label: 'FAQ' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  return (
    <header className="sticky top-0 z-[500] border-b border-beige/60 bg-cream/85 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                cn(
                  'rounded-lg px-3 py-2 text-sm font-medium transition',
                  isActive ? 'bg-warmwhite text-dark shadow-sm' : 'text-brown hover:text-dark',
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            to="/editor"
            className="hidden h-9 items-center gap-1.5 rounded-full bg-dark px-4 text-sm font-medium text-warmwhite transition hover:bg-brown sm:inline-flex"
          >
            <Sparkles className="h-4 w-4" /> Start Creating
          </Link>
          <Link
            to="/editor"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-dark px-3 text-sm font-medium text-warmwhite transition hover:bg-brown sm:hidden"
          >
            <Sparkles className="h-4 w-4" /> Create
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-brown transition hover:bg-beige/60 lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open ? (
        <div className="border-t border-beige/60 bg-warmwhite lg:hidden">
          <nav className="container-page flex flex-col py-2">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-2.5 text-sm font-medium transition',
                    isActive ? 'bg-cream text-dark' : 'text-brown hover:bg-cream/70',
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  )
}
