import { Simulated } from '../ui/Badge'

/**
 * Lightweight trail preview drawn with SVG. It does not load map tiles.
 * Points are scaled to fit the box, so it shows shape and direction, not a real map.
 */
export default function TrailMap({ points = [], height = 'h-48' }) {
  if (!points.length) {
    return (
      <div className={`bg-grid grid ${height} place-items-center rounded-xl border border-ink-600 bg-ink-900/80 text-center`}>
        <div>
          <p className="text-sm font-medium text-silver-300">Location unavailable</p>
          <p className="mt-1 text-xs text-silver-500">No position was recorded for this alert.</p>
        </div>
      </div>
    )
  }

  const W = 400
  const H = 200
  const pad = 28
  const lats = points.map((p) => p.lat)
  const lngs = points.map((p) => p.lng)
  // Pad tiny spans so a single point (or a short trail) is drawn in the centre, not a corner.
  const MIN_SPAN = 0.0005
  let minLat = Math.min(...lats)
  let maxLat = Math.max(...lats)
  let minLng = Math.min(...lngs)
  let maxLng = Math.max(...lngs)
  if (maxLat - minLat < MIN_SPAN) {
    const mid = (minLat + maxLat) / 2
    minLat = mid - MIN_SPAN / 2
    maxLat = mid + MIN_SPAN / 2
  }
  if (maxLng - minLng < MIN_SPAN) {
    const mid = (minLng + maxLng) / 2
    minLng = mid - MIN_SPAN / 2
    maxLng = mid + MIN_SPAN / 2
  }
  const spanLat = maxLat - minLat
  const spanLng = maxLng - minLng

  const project = (p) => ({
    x: pad + ((p.lng - minLng) / spanLng) * (W - pad * 2),
    y: H - pad - ((p.lat - minLat) / spanLat) * (H - pad * 2),
  })

  const xy = points.map(project)
  const last = xy[xy.length - 1]
  const path = xy.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
  const anySimulated = points.some((p) => p.simulated)
  const lastPoint = points[points.length - 1]

  return (
    <div className={`relative ${height} overflow-hidden rounded-xl border border-ink-600 bg-ink-900`}>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Location trail preview">
        <defs>
          <pattern id="trailgrid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M24 0H0V24" fill="none" stroke="rgba(154,165,181,0.08)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width={W} height={H} fill="url(#trailgrid)" />
        {xy.length > 1 && <path d={path} fill="none" stroke="#22d3ee" strokeWidth="2" strokeDasharray="5 4" strokeLinecap="round" />}
        {xy.slice(0, -1).map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="3" fill="#0e7490" stroke="#22d3ee" strokeWidth="1" />
        ))}
        <circle cx={last.x} cy={last.y} r="14" fill="rgba(255,77,109,0.15)" />
        <circle cx={last.x} cy={last.y} r="6" fill="#ff4d6d" stroke="#fff" strokeWidth="1.5" />
      </svg>
      <div className="absolute bottom-2 left-2 rounded-md bg-ink-950/80 px-2 py-1 font-mono text-[10px] text-silver-300">
        {lastPoint.lat.toFixed(4)}, {lastPoint.lng.toFixed(4)}
      </div>
      <div className="absolute right-2 top-2 flex gap-1.5">
        {anySimulated && <Simulated>Demo location</Simulated>}
        <span className="rounded-md border border-ink-500 bg-ink-950/80 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-silver-400">
          Trail preview
        </span>
      </div>
    </div>
  )
}
