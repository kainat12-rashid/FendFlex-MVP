export default function Logo({ compact = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-10 w-10 place-items-center rounded-xl border border-neon/40 bg-ink-900 glow-neon">
        <svg viewBox="0 0 64 64" className="h-6 w-6" fill="none" aria-hidden="true">
          <path d="M32 8 14 15v15c0 12 8 21 18 26 10-5 18-14 18-26V15L32 8Z" stroke="#22d3ee" strokeWidth="4" strokeLinejoin="round" />
          <path d="M24 30h16M32 22v16" stroke="#c0c8d4" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <p className="text-lg font-semibold tracking-wide text-silver-100">
            Fend<span className="text-neon">Flex</span>
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-silver-500">Safety Platform</p>
        </div>
      )}
    </div>
  )
}
