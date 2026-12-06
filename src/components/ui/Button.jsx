import { forwardRef } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '../../lib/utils'

const VARIANTS = {
  primary: 'bg-dark text-warmwhite hover:bg-brown focus-visible:ring-dark/30',
  secondary: 'bg-softpink text-dark hover:bg-blush focus-visible:ring-softpink/60',
  outline: 'border border-brown/25 bg-transparent text-dark hover:bg-cream focus-visible:ring-brown/20',
  ghost: 'bg-transparent text-dark hover:bg-beige/60 focus-visible:ring-brown/20',
  subtle: 'bg-beige/70 text-brown hover:bg-beige focus-visible:ring-brown/20',
  danger: 'bg-[#B4554E] text-white hover:bg-[#9c4741] focus-visible:ring-[#B4554E]/40',
}

const SIZES = {
  xs: 'h-8 gap-1.5 rounded-lg px-2.5 text-xs',
  sm: 'h-9 gap-1.5 rounded-lg px-3 text-sm',
  md: 'h-11 gap-2 rounded-xl px-5 text-sm',
  lg: 'h-12 gap-2 rounded-full px-7 text-base',
  icon: 'h-10 w-10 items-center justify-center rounded-full p-0',
  'icon-sm': 'h-8 w-8 items-center justify-center rounded-lg p-0',
}

export function buttonClasses({ variant = 'primary', size = 'md', className = '' } = {}) {
  return [
    'inline-flex select-none items-center justify-center font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-offset-cream',
    VARIANTS[variant] || VARIANTS.primary,
    SIZES[size] || SIZES.md,
    className,
  ]
    .filter(Boolean)
    .join(' ')
}

const Button = forwardRef(function Button(
  {
    children,
    variant = 'primary',
    size = 'md',
    className,
    loading = false,
    disabled = false,
    icon: Icon,
    iconRight: IconRight,
    type = 'button',
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex select-none items-center justify-center font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-offset-cream disabled:cursor-not-allowed disabled:opacity-50',
        VARIANTS[variant] || VARIANTS.primary,
        SIZES[size] || SIZES.md,
        className,
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : Icon ? (
        <Icon className={cn(size === 'lg' ? 'h-5 w-5' : 'h-4 w-4', 'shrink-0')} />
      ) : null}
      {children}
      {IconRight ? <IconRight className="h-4 w-4 shrink-0" /> : null}
    </button>
  )
})

export default Button
