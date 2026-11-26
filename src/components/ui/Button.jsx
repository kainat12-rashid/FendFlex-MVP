const VARIANTS = {
  primary:
    'bg-neon text-ink-950 font-semibold hover:bg-cyan-300 disabled:bg-ink-600 disabled:text-silver-500',
  secondary:
    'border border-ink-500 bg-ink-700/60 text-silver-100 hover:border-neon/60 hover:text-neon disabled:opacity-50',
  danger:
    'bg-alert/90 text-white font-semibold hover:bg-alert disabled:opacity-50',
  ghost: 'text-silver-300 hover:bg-ink-700/70 hover:text-silver-100 disabled:opacity-50',
}

const SIZES = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-5 py-3 text-base',
}

export default function Button({
  variant = 'secondary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...rest
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-xl transition-colors disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}
