export const STORAGE_KEY = 'fendflex.demo.v1'

// Bump when stored demo data needs a one-time migration (see AppContext).
export const DATA_VERSION = 4

// Default secret voice-code phrase for the sample bracelet (simulated concept).
export const DEFAULT_VOICE_CODE = 'Help Me'
// Phrase used by earlier versions of the demo. Migrated to DEFAULT_VOICE_CODE.
export const LEGACY_VOICE_CODE = 'blue harbor'

export const MAX_CONTACTS = 5

export const DEVICE_TYPES = [
  { value: 'bracelet', label: 'Bracelet', icon: 'bracelet' },
  { value: 'keychain', label: 'Keychain', icon: 'keychain' },
  { value: 'ring', label: 'Ring', icon: 'ring' },
  { value: 'necklace', label: 'Necklace', icon: 'necklace' },
  { value: 'hairpin', label: 'Hairpin', icon: 'hairpin' },
  { value: 'child_watch', label: "Children's watch", icon: 'watch' },
]

export const ALERT_STATUS = {
  active: { label: 'Active', tone: 'alert' },
  acknowledged: { label: 'Acknowledged', tone: 'warn' },
  resolved: { label: 'Resolved', tone: 'ok' },
  cancelled: { label: 'Cancelled', tone: 'silver' },
  test: { label: 'Test run', tone: 'neon' },
}

export const OPEN_STATUSES = ['active', 'acknowledged']

export const DEMO_LOCATION_PRESETS = [
  { name: 'University Campus Gate', lat: 40.7295, lng: -73.9965 },
  { name: 'Library Entrance', lat: 40.7308, lng: -73.9973 },
  { name: 'Bus Stop, Main Street', lat: 40.7271, lng: -73.9921 },
]

// Fixed sample location used for every SOS activation. Browser location is never requested.
export const DEMO_LOCATION_LABEL = 'Demo Location \u2013 Simulated GPS'
export const DEMO_LOCATION = { name: DEMO_LOCATION_LABEL, lat: 40.7295, lng: -73.9965 }

export const DISCLAIMER_SHORT =
  'Demo prototype. No real emergency service, SMS or hardware is connected.'
