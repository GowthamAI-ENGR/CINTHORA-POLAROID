import { cn } from '../../lib/utils'

export default function Slider({
  label,
  value,
  min = 0,
  max = 1,
  step = 0.01,
  onChange,
  onCommit,
  onStart,
  formatValue,
  suffix = '',
  className,
  disabled = false,
  showValue = true,
}) {
  const display =
    typeof formatValue === 'function'
      ? formatValue(value)
      : `${Math.round(Number(value) * 100) / 100}${suffix}`

  return (
    <div className={cn('w-full', className)}>
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-brown">{label}</span>
        {showValue ? <span className="text-[11px] tabular-nums text-brown/70">{display}</span> : null}
      </div>
      <input
        type="range"
        className="ps-range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-label={label}
        onChange={(e) => onChange?.(Number(e.target.value))}
        onPointerDown={() => onStart?.()}
        onPointerUp={() => onCommit?.()}
        onKeyUp={() => onCommit?.()}
      />
    </div>
  )
}
