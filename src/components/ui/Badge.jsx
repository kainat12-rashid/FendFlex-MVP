const TONES = {
  alert: 'border-alert/40 bg-alert/10 text-alert',
  warn: 'border-warn/40 bg-warn/10 text-warn',
  ok: 'border-ok/40 bg-ok/10 text-ok',
  neon: 'border-neon/40 bg-neon/10 text-neon',
  silver: 'border-silver-500/40 bg-silver-500/10 text-silver-300',
}

export default function Badge({ tone = 'silver', children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  )
}

export function Simulated({ children = 'Simulated' }) {
  return (
    <span className="inline-flex items-center rounded-md border border-dashed border-warn/50 bg-warn/5 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-warn">
      {children}
    </span>
  )
}
