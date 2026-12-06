import { Link } from 'react-router-dom'
import { Camera, Home, Sparkles } from 'lucide-react'
import { buttonClasses } from '../components/ui/Button'

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-warmwhite shadow-card ring-1 ring-beige">
        <Camera className="h-7 w-7 text-brown" />
      </span>
      <p className="mt-6 font-serif text-6xl font-bold text-dark">404</p>
      <h1 className="mt-2 font-serif text-2xl font-semibold text-dark">
        This memory hasn&apos;t been developed
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-brown">
        The page you&apos;re looking for isn&apos;t here. Let&apos;s get you back to the studio.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link to="/" className={buttonClasses({ variant: 'outline' })}>
          <Home className="h-4 w-4" /> Go home
        </Link>
        <Link to="/editor" className={buttonClasses()}>
          <Sparkles className="h-4 w-4" /> Open the studio
        </Link>
      </div>
    </div>
  )
}
