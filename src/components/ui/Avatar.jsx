export function initialsOf(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}

export default function Avatar({ name, className = 'h-10 w-10 text-sm' }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full border border-neon/40 bg-ink-900 font-semibold text-neon ${className}`}
      aria-hidden="true"
    >
      {initialsOf(name)}
    </span>
  )
}
