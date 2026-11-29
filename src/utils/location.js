import { DEMO_LOCATION } from '../data/constants'

/**
 * Returns the fixed demo location for an alert. It is simulated: the browser's
 * geolocation API is never called, so no permission prompt is shown.
 */
export function getDemoLocation() {
  return {
    lat: DEMO_LOCATION.lat,
    lng: DEMO_LOCATION.lng,
    simulated: true,
    source: 'demo',
    label: DEMO_LOCATION.name,
    reason: 'Fixed sample location. This is not your real-time position.',
  }
}
