export default function Card({ children, className = '', as: Tag = 'section', glow = false, ...rest }) {
  return (
    <Tag
      className={`relative rounded-2xl border border-ink-600/70 bg-ink-800/70 p-5 backdrop-blur-sm ${
        glow ? 'glow-neon' : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  )
}

export function CardTitle({ children, action, icon }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-silver-300">
        {icon}
        {children}
      </h2>
      {action}
    </div>
  )
}
