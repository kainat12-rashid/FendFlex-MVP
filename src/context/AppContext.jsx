import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { DATA_VERSION, DEFAULT_VOICE_CODE, LEGACY_VOICE_CODE, MAX_CONTACTS, OPEN_STATUSES, STORAGE_KEY } from '../data/constants'
import { buildSeedData, sampleRing, smsText } from '../data/seed'
import { makeAlertId, normalizePhrase, phoneDigits, uid } from '../utils/format'

const AppContext = createContext(null)

/** One-time upgrade of data saved by earlier versions of this demo. */
function migrate(data) {
  const version = data.dataVersion || 1
  if (version >= DATA_VERSION) return data
  const next = { ...data, dataVersion: DATA_VERSION }
  if (version < 2) {
    // Version 2: activation asks for browser GPS first, with a labelled demo fallback.
    next.settings = { ...next.settings, locationMode: 'browser' }
    if (!next.devices.some((d) => d.type === 'ring')) {
      next.devices = [...next.devices, sampleRing(new Date().toISOString())]
    }
  }
  if (version < 3) {
    // Version 3: the default voice code changed from "blue harbor" to "Help Me".
    next.devices = next.devices.map((d) =>
      normalizePhrase(d.voiceCode) === LEGACY_VOICE_CODE ? { ...d, voiceCode: DEFAULT_VOICE_CODE } : d,
    )
  }
  return next
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && parsed.profile && Array.isArray(parsed.contacts) && Array.isArray(parsed.devices) && Array.isArray(parsed.alerts)) {
        const defaults = buildSeedData().settings
        return migrate({ ...parsed, settings: { ...defaults, ...parsed.settings } })
      }
    }
  } catch {
    // Corrupt data: fall back to the seed.
  }
  return buildSeedData()
}

function creationNote(location) {
  if (!location) return 'Location unavailable.'
  if (location.simulated) return `Demo location used. ${location.reason || ''}`.trim()
  return 'Browser GPS location captured.'
}

function hasDuplicatePhone(contacts, phone, exceptId) {
  const digits = phoneDigits(phone)
  return contacts.some((c) => c.id !== exceptId && phoneDigits(c.phone) === digits)
}

/**
 * Simulated notifier. It only builds message records. No SMS is sent anywhere.
 * A real SMS provider would replace this function in a future version.
 */
function simulateNotifications(kind, state, placeLabel) {
  const at = new Date().toISOString()
  return [...state.contacts]
    .sort((a, b) => a.priority - b.priority)
    .map((c) => ({
      id: uid('n'),
      contactId: c.id,
      contactName: c.name,
      kind,
      channel: 'sms_simulated',
      message: smsText(kind, state.profile.name, placeLabel),
      at,
    }))
}

function placeLabelOf(alert) {
  const last = alert.locations[alert.locations.length - 1]
  if (!last) return ''
  const coords = `${last.lat.toFixed(4)}, ${last.lng.toFixed(4)}`
  return last.simulated ? `${last.label || coords} (demo location)` : coords
}

export function AppProvider({ children }) {
  const [state, setState] = useState(loadState)
  const stateRef = useRef(state)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Storage full or blocked. The app keeps working in memory.
    }
  }, [state])

  const commit = useCallback((updater) => {
    const next = updater(stateRef.current)
    stateRef.current = next
    setState(next)
    return next
  }, [])

  const actions = useMemo(() => {
    const getOpenAlert = () => stateRef.current.alerts.find((a) => OPEN_STATUSES.includes(a.status))

    const patchAlert = (id, fn) =>
      commit((s) => ({ ...s, alerts: s.alerts.map((a) => (a.id === id ? fn(a) : a)) }))

    return {
      // Profile and settings
      updateProfile: (patch) => commit((s) => ({ ...s, profile: { ...s.profile, ...patch } })),
      updateSettings: (patch) => commit((s) => ({ ...s, settings: { ...s.settings, ...patch } })),
      verifyPin: (pin) => stateRef.current.profile.pin === pin,
      changePin: (current, next) => {
        if (stateRef.current.profile.pin !== current) return { ok: false, error: 'Current PIN is incorrect.' }
        if (!/^\d{4,6}$/.test(next)) return { ok: false, error: 'New PIN must be 4 to 6 digits.' }
        commit((s) => ({ ...s, profile: { ...s.profile, pin: next } }))
        return { ok: true }
      },

      // Contacts
      addContact: (data) => {
        if (stateRef.current.contacts.length >= MAX_CONTACTS) {
          return { ok: false, error: `The MVP allows up to ${MAX_CONTACTS} contacts.` }
        }
        if (hasDuplicatePhone(stateRef.current.contacts, data.phone)) {
          return { ok: false, error: 'Another contact already uses this phone number.' }
        }
        const priority = stateRef.current.contacts.length + 1
        commit((s) => ({ ...s, contacts: [...s.contacts, { ...data, id: uid('c'), priority }] }))
        return { ok: true }
      },
      updateContact: (id, data) => {
        if (hasDuplicatePhone(stateRef.current.contacts, data.phone, id)) {
          return { ok: false, error: 'Another contact already uses this phone number.' }
        }
        commit((s) => ({ ...s, contacts: s.contacts.map((c) => (c.id === id ? { ...c, ...data } : c)) }))
        return { ok: true }
      },
      removeContact: (id) =>
        commit((s) => ({
          ...s,
          contacts: s.contacts
            .filter((c) => c.id !== id)
            .sort((a, b) => a.priority - b.priority)
            .map((c, i) => ({ ...c, priority: i + 1 })),
        })),
      moveContact: (id, direction) =>
        commit((s) => {
          const list = [...s.contacts].sort((a, b) => a.priority - b.priority)
          const i = list.findIndex((c) => c.id === id)
          const j = i + direction
          if (i < 0 || j < 0 || j >= list.length) return s
          ;[list[i], list[j]] = [list[j], list[i]]
          return { ...s, contacts: list.map((c, idx) => ({ ...c, priority: idx + 1 })) }
        }),

      // Devices
      addDevice: (data) =>
        commit((s) => ({
          ...s,
          devices: [
            ...s.devices,
            { ...data, id: uid('d'), status: 'active', battery: 100, addedAt: new Date().toISOString() },
          ],
        })),
      updateDevice: (id, data) =>
        commit((s) => ({ ...s, devices: s.devices.map((d) => (d.id === id ? { ...d, ...data } : d)) })),
      removeDevice: (id) => {
        const open = getOpenAlert()
        if (open && open.deviceId === id) {
          return { ok: false, error: 'This device has an open alert. Close the alert first.' }
        }
        commit((s) => ({ ...s, devices: s.devices.filter((d) => d.id !== id) }))
        return { ok: true }
      },

      // Alerts
      getOpenAlert,
      triggerAlert: ({ deviceId, source, location }) => {
        const existing = getOpenAlert()
        if (existing) return { alert: existing, duplicate: true }
        const device = stateRef.current.devices.find((d) => d.id === deviceId)
        if (!device || device.status !== 'active') return { alert: null, error: 'Device is not active.' }

        const now = new Date().toISOString()
        const alert = {
          id: makeAlertId(now),
          deviceId: device.id,
          deviceName: device.name,
          triggerSource: source,
          status: 'active',
          startedAt: now,
          endedAt: null,
          locations: location ? [{ ...location, at: now }] : [],
          events: [
            {
              type: 'created',
              actor: stateRef.current.profile.name,
              at: now,
              note: creationNote(location),
            },
          ],
          notifications: [],
        }
        alert.notifications = simulateNotifications('created', stateRef.current, placeLabelOf(alert))
        commit((s) => ({ ...s, alerts: [alert, ...s.alerts] }))
        return { alert, duplicate: false }
      },
      addLocationPoint: (alertId, point) =>
        patchAlert(alertId, (a) =>
          OPEN_STATUSES.includes(a.status)
            ? { ...a, locations: [...a.locations, { ...point, at: new Date().toISOString() }] }
            : a,
        ),
      acknowledgeAlert: (alertId, actor) => {
        const alert = stateRef.current.alerts.find((a) => a.id === alertId)
        if (!alert || alert.status !== 'active') return { ok: false }
        const now = new Date().toISOString()
        patchAlert(alertId, (a) => ({
          ...a,
          status: 'acknowledged',
          events: [...a.events, { type: 'acknowledged', actor, at: now, note: '' }],
          notifications: [...a.notifications, ...simulateNotifications('acknowledged', stateRef.current, placeLabelOf(a))],
        }))
        return { ok: true }
      },
      resolveAlert: (alertId, actor, note = '') => {
        const alert = stateRef.current.alerts.find((a) => a.id === alertId)
        if (!alert || !OPEN_STATUSES.includes(alert.status)) return { ok: false }
        const now = new Date().toISOString()
        patchAlert(alertId, (a) => ({
          ...a,
          status: 'resolved',
          endedAt: now,
          events: [...a.events, { type: 'resolved', actor, at: now, note }],
          notifications: [...a.notifications, ...simulateNotifications('resolved', stateRef.current, placeLabelOf(a))],
        }))
        return { ok: true }
      },
      cancelAlert: (alertId, pin, note = '') => {
        const alert = stateRef.current.alerts.find((a) => a.id === alertId)
        if (!alert || !OPEN_STATUSES.includes(alert.status)) return { ok: false, error: 'Alert is already closed.' }
        if (stateRef.current.profile.pin !== pin) return { ok: false, error: 'Incorrect PIN. The alert stays open.' }
        const now = new Date().toISOString()
        patchAlert(alertId, (a) => ({
          ...a,
          status: 'cancelled',
          endedAt: now,
          events: [...a.events, { type: 'cancelled', actor: stateRef.current.profile.name, at: now, note }],
          notifications: [...a.notifications, ...simulateNotifications('cancelled', stateRef.current, placeLabelOf(a))],
        }))
        return { ok: true }
      },
      clearHistory: () =>
        commit((s) => ({ ...s, alerts: s.alerts.filter((a) => OPEN_STATUSES.includes(a.status)) })),
      resetDemo: () => commit(() => buildSeedData()),
    }
  }, [commit])

  const openAlert = state.alerts.find((a) => OPEN_STATUSES.includes(a.status)) || null

  const value = useMemo(() => ({ ...state, openAlert, ...actions }), [state, openAlert, actions])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
