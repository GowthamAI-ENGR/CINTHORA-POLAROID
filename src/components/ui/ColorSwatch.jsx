import { cn, isHexColor } from '../../lib/utils'

export default function ColorSwatch({
  value,
  onChange,
  presets = [],
  label,
  className,
  showHex = true,
  size = 'md',
}) {
  const dimension = size === 'sm' ? 'h-7 w-7' : 'h-9 w-9'
  return (
    <div className={cn('w-full', className)}>
      {label ? <p className="mb-1.5 text-xs font-medium text-brown">{label}</p> : null}
      <div className="flex items-center gap-2">
        <label
          className={cn(
            'relative shrink-0 cursor-pointer overflow-hidden rounded-full border-2 border-warmwhite shadow-inner ring-1 ring-beige transition hover:ring-brown/40',
            dimension,
          )}
          style={{ backgroundColor: value || '#FFFDF9' }}
          title="Choose a custom color"
        >
          <input
            type="color"
            value={isHexColor(value) ? value : '#FFFDF9'}
            onChange={(e) => onChange?.(e.target.value)}
            className="absolute inset-0 cursor-pointer opacity-0"
            aria-label={label || 'Choose color'}
          />
        </label>
        {showHex ? (
          <input
            className="input-base h-8 flex-1 px-2 py-1 text-xs uppercase"
            value={value || ''}
            onChange={(e) => {
              const v = e.target.value
              if (v.startsWith('#') && (v.length <= 7)) onChange?.(v)
            }}
            onBlur={(e) => {
              if (!isHexColor(e.target.value)) onChange?.(value)
            }}
            aria-label="Hex color"
          />
        ) : null}
      </div>
      {presets.length ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {presets.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => onChange?.(color)}
              aria-label={`Use color ${color}`}
              className={cn(
                'h-6 w-6 rounded-full border border-dark/10 transition hover:scale-110',
                value?.toLowerCase() === color.toLowerCase() ? 'ring-2 ring-brown ring-offset-1' : '',
              )}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      ) : null}
    </div>
  )
}
