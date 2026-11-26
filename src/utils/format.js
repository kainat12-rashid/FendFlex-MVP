export function formatDateTime(iso) {
  if (!iso) return '-'
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatTime(iso) {
  if (!iso) return '-'
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

export function formatDuration(startIso, endIso) {
  if (!startIso) return '-'
  const end = endIso ? new Date(endIso) : new Date()
  const secs = Math.max(0, Math.round((end - new Date(startIso)) / 1000))
  const m = Math.floor(secs / 60)
  const s = secs % 60
  return m > 0 ? `${m}m ${s}s` : `${s}s`
}

export function timeAgo(iso) {
  const secs = Math.round((Date.now() - new Date(iso).getTime()) / 1000)
  if (secs < 60) return 'just now'
  const mins = Math.round(secs / 60)
  if (mins < 60) return `${mins} min ago`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return `${hrs} h ago`
  const days = Math.round(hrs / 24)
  return `${days} d ago`
}

export function uid(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-4)}`
}

export function normalizePhrase(text) {
  return (text || '').toLowerCase().replace(/\s+/g, ' ').trim()
}

export function phoneDigits(value) {
  return (value || '').replace(/\D/g, '')
}

/** Accepts digits, spaces, dashes, brackets and one leading +. Requires 7 to 15 digits. */
export function isValidPhone(value) {
  const v = (value || '').trim()
  if (!/^\+?[\d\s()-]+$/.test(v)) return false
  const n = phoneDigits(v).length
  return n >= 7 && n <= 15
}

export function formatDate(iso) {
  if (!iso) return '-'
  return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

const pad = (n) => String(n).padStart(2, '0')

/** Readable alert ID, e.g. FF-261126-K3QZ. */
export function makeAlertId(date = new Date()) {
  const d = new Date(date)
  const ymd = `${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}`
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, '0')
  return `FF-${ymd}-${rand}`
}

export function displayAlertId(alert) {
  return (alert?.id || '').toUpperCase()
}

/** Human-readable description of a location point. */
export function describeLocation(point) {
  if (!point) return { coords: 'Unavailable', source: 'No location recorded', simulated: false, reason: '' }
  const coords = `${point.lat.toFixed(5)}, ${point.lng.toFixed(5)}`
  if (point.simulated) {
    return {
      coords,
      source: `Demo location (simulated)${point.label ? `: ${point.label}` : ''}`,
      short: 'Demo location (simulated)',
      simulated: true,
      reason: point.reason || '',
    }
  }
  const acc = point.accuracy ? ` (accuracy about ${Math.round(point.accuracy)} m)` : ''
  return { coords, source: `Browser GPS${acc}`, short: 'Browser GPS', simulated: false, reason: '' }
}

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}
