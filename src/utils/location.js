import { DEMO_LOCATION_PRESETS } from '../data/constants'

// Safety net in case the user never answers the browser permission prompt.
const GPS_TIMEOUT_MS = 15000

const ERROR_REASONS = {
  1: 'Location permission was denied.',
  2: 'The browser could not determine a position.',
  3: 'The location request timed out.',
}

function demoStart(settings, reason) {
  const preset = DEMO_LOCATION_PRESETS[settings.demoLocationIndex] || DEMO_LOCATION_PRESETS[0]
  return { lat: preset.lat, lng: preset.lng, simulated: true, source: 'demo', label: preset.name, reason }
}

// Small random walk so a demo trail visibly moves.
function demoStep(prev) {
  return {
    lat: prev.lat + (Math.random() - 0.35) * 0.00035,
    lng: prev.lng + (Math.random() - 0.35) * 0.00035,
    simulated: true,
    source: 'demo',
    label: prev.label,
    reason: prev.reason,
  }
}

/** Asks the browser for the real position. Resolves { ok, point } or { ok: false, reason }. */
export function requestBrowserLocation() {
  if (!window.isSecureContext) {
    return Promise.resolve({ ok: false, reason: 'Browser location needs HTTPS or localhost.' })
  }
  if (!('geolocation' in navigator)) {
    return Promise.resolve({ ok: false, reason: 'This browser does not support location.' })
  }
  return new Promise((resolve) => {
    let settled = false
    const finish = (value) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve(value)
    }
    const timer = setTimeout(() => finish({ ok: false, reason: 'No location response was received in time.' }), GPS_TIMEOUT_MS)
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        finish({
          ok: true,
          point: {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
            simulated: false,
            source: 'gps',
          },
        }),
      (err) => finish({ ok: false, reason: ERROR_REASONS[err.code] || 'Location unavailable.' }),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 },
    )
  })
}

/**
 * Returns a location point for an alert.
 * - First point: tries browser GPS (asks permission). Falls back to a labelled demo location.
 * - Later points: continue the demo walk if the alert started on a demo location,
 *   otherwise ask GPS again and skip the update (null) if it fails.
 * - 'demo' mode in Settings always uses the demo location (presentation mode).
 */
export async function getCurrentLocation(settings, previous) {
  if (previous?.simulated) return demoStep(previous)
  if (settings.locationMode === 'demo') {
    return previous ? demoStep(previous) : demoStart(settings, 'Demo location mode is selected in Settings.')
  }
  const gps = await requestBrowserLocation()
  if (gps.ok) return gps.point
  if (previous) return null
  return demoStart(settings, gps.reason)
}
