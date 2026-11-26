import { DISCLAIMER_SHORT } from '../../data/constants'

export default function DemoBanner() {
  return (
    <div
      role="note"
      className="flex items-center justify-center gap-2 border-b border-warn/30 bg-warn/10 px-4 py-1.5 text-center text-[11px] font-medium tracking-wide text-warn"
    >
      <span className="font-mono uppercase">Demo</span>
      <span className="hidden text-warn/60 sm:inline">|</span>
      <span>{DISCLAIMER_SHORT}</span>
    </div>
  )
}
