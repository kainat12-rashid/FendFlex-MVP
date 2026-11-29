import { DATA_VERSION, DEFAULT_VOICE_CODE, DEMO_LOCATION_PRESETS } from './constants'
import { makeAlertId } from '../utils/format'

const hoursAgo = (h, extraMin = 0) =>
  new Date(Date.now() - h * 3600_000 - extraMin * 60_000).toISOString()

const pt = (lat, lng, at, label) => ({
  lat,
  lng,
  at,
  simulated: true,
  source: 'demo',
  label,
  reason: 'Sample data.',
})

/** Sample ring device. Also added to older saved data by the migration in AppContext. */
export function sampleRing(addedAt = hoursAgo(24 * 5)) {
  return {
    id: 'd_3_ring',
    name: 'Night Walk Ring',
    type: 'ring',
    status: 'active',
    battery: 48,
    voiceCode: '',
    sample: true,
    addedAt,
  }
}

function smsText(kind, name, place) {
  const where = place ? ` Last position: ${place}.` : ' Location unavailable.'
  switch (kind) {
    case 'created':
      return `[SIMULATED SMS] FendFlex alert: ${name} requested help.${where}`
    case 'acknowledged':
      return `[SIMULATED SMS] FendFlex update: ${name}'s alert was acknowledged.`
    case 'cancelled':
      return `[SIMULATED SMS] FendFlex update: ${name} cancelled the alert with a PIN.`
    case 'resolved':
      return `[SIMULATED SMS] FendFlex update: ${name}'s alert was marked resolved.`
    default:
      return ''
  }
}

/** Current default profile identity. Also applied to older saved data by the version 4 migration. */
export const DEFAULT_PROFILE_IDENTITY = { name: 'Salaar Sikander', email: 'salaar43@gmail.com' }

/** Current default emergency contacts. Also applied to older saved data by the version 4 migration. */
export function defaultContacts() {
  return [
    { id: 'c_1', name: 'Abu', relationship: 'Father', phone: '0324564234', email: 'raza12@gmail.com', priority: 1 },
    { id: 'c_2', name: 'Ammi', relationship: 'Mother', phone: '0342656789', email: 'saima@gmail.com', priority: 2 },
    { id: 'c_3', name: 'Police', relationship: 'Police (demo)', phone: '0995234515', email: '', priority: 3 },
  ]
}

export function buildSeedData() {
  const profile = {
    ...DEFAULT_PROFILE_IDENTITY,
    phone: '+1 555 0100',
    medicalNote: 'Asthma. Carries inhaler.',
    pin: '1234',
  }

  const contacts = defaultContacts()

  const devices = [
    { id: 'd_1', name: 'Everyday Bracelet', type: 'bracelet', status: 'active', battery: 86, voiceCode: DEFAULT_VOICE_CODE, sample: true, addedAt: hoursAgo(24 * 20) },
    { id: 'd_2', name: 'Backpack Keychain', type: 'keychain', status: 'active', battery: 64, voiceCode: '', sample: true, addedAt: hoursAgo(24 * 12) },
    sampleRing(),
  ]

  const [gate, library, bus] = DEMO_LOCATION_PRESETS

  const mkNotifications = (kinds, at, place) =>
    kinds.flatMap((kind) =>
      contacts.map((c) => ({
        id: `n_${kind}_${c.id}_${at.slice(-8)}`,
        contactId: c.id,
        contactName: c.name,
        kind,
        channel: 'sms_simulated',
        message: smsText(kind, profile.name, place),
        at,
      })),
    )

  const alerts = [
    {
      id: makeAlertId(hoursAgo(26, 0)),
      deviceId: 'd_1',
      deviceName: 'Everyday Bracelet',
      triggerSource: 'button',
      status: 'resolved',
      startedAt: hoursAgo(26, 0),
      endedAt: hoursAgo(25, 38),
      locations: [
        pt(gate.lat, gate.lng, hoursAgo(26, 0), gate.name),
        pt(gate.lat + 0.0004, gate.lng + 0.0003, hoursAgo(25, 56), gate.name),
        pt(library.lat, library.lng, hoursAgo(25, 50), library.name),
      ],
      events: [
        { type: 'created', actor: 'Salaar Sikander', at: hoursAgo(26, 0), note: '' },
        { type: 'acknowledged', actor: 'Abu (demo)', at: hoursAgo(25, 58), note: '' },
        { type: 'resolved', actor: 'Operator (demo)', at: hoursAgo(25, 38), note: 'Walked to the library. Safe.' },
      ],
      notifications: mkNotifications(['created', 'acknowledged', 'resolved'], hoursAgo(26, 0), gate.name),
    },
    {
      id: makeAlertId(hoursAgo(72, 0)),
      deviceId: 'd_2',
      deviceName: 'Backpack Keychain',
      triggerSource: 'button',
      status: 'cancelled',
      startedAt: hoursAgo(72, 0),
      endedAt: hoursAgo(71, 59),
      locations: [pt(bus.lat, bus.lng, hoursAgo(72, 0), bus.name)],
      events: [
        { type: 'created', actor: 'Salaar Sikander', at: hoursAgo(72, 0), note: '' },
        { type: 'cancelled', actor: 'Salaar Sikander', at: hoursAgo(71, 59), note: 'Accidental press.' },
      ],
      notifications: mkNotifications(['created', 'cancelled'], hoursAgo(72, 0), bus.name),
    },
    {
      id: makeAlertId(hoursAgo(24 * 6, 0)),
      deviceId: 'd_1',
      deviceName: 'Everyday Bracelet',
      triggerSource: 'voice_code',
      status: 'resolved',
      startedAt: hoursAgo(24 * 6, 0),
      endedAt: hoursAgo(24 * 6 - 1, 20),
      locations: [],
      events: [
        { type: 'created', actor: 'Salaar Sikander', at: hoursAgo(24 * 6, 0), note: 'Location unavailable.' },
        { type: 'acknowledged', actor: 'Ammi (demo)', at: hoursAgo(24 * 6, -3), note: '' },
        { type: 'resolved', actor: 'Operator (demo)', at: hoursAgo(24 * 6 - 1, 20), note: 'Contact reached the user by phone.' },
      ],
      notifications: mkNotifications(['created', 'acknowledged', 'resolved'], hoursAgo(24 * 6, 0), ''),
    },
  ]

  const settings = {
    holdSeconds: 2,
    locationMode: 'demo', // fixed simulated location only. Browser GPS is never requested.
    demoLocationIndex: 0,
    locationIntervalSeconds: 6,
    soundMuted: false, // alert tone on SOS activation
  }

  return { dataVersion: DATA_VERSION, profile, contacts, devices, alerts, settings }
}

export { smsText }
