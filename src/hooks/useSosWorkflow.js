import { useCallback, useRef, useState } from 'react'
import { useApp } from '../context/AppContext'
import { getCurrentLocation } from '../utils/location'
import { playAlertTone, primeAudio } from '../utils/alertSound'

/**
 * Shared SOS workflow used by the Dashboard quick button, the SOS button and the voice code.
 *   start()   -> checks the device, then opens the confirmation (or runs a test).
 *   confirm() -> requests browser location (demo fallback) and creates the demo alert.
 * Nothing is sent anywhere. The alert is stored in localStorage only.
 */
export function useSosWorkflow({ onCreated } = {}) {
  const { devices, settings, triggerAlert } = useApp()
  const [pending, setPending] = useState(null) // { deviceId, deviceName, source }
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null) // { tone, text }
  const busyRef = useRef(false)

  const start = useCallback(
    (deviceId, source, { testMode = false } = {}) => {
      const device = devices.find((d) => d.id === deviceId && d.status === 'active')
      if (!device) {
        setMessage({ tone: 'warn', text: 'No active device. Enable one on the Device Management page.' })
        return
      }
      if (testMode) {
        setMessage({
          tone: 'neon',
          text: `Test run complete via ${source === 'voice_code' ? 'voice code' : 'SOS button'}. No alert was created and no messages were generated.`,
        })
        return
      }
      setMessage(null)
      setPending({ deviceId: device.id, deviceName: device.name, source })
    },
    [devices],
  )

  const cancel = useCallback(() => {
    if (!busyRef.current) setPending(null)
  }, [])

  const confirm = useCallback(async () => {
    if (!pending || busyRef.current) return
    busyRef.current = true
    setBusy(true)
    // The confirm click is the user gesture that unlocks browser audio for the alert tone.
    if (!settings.soundMuted) primeAudio()
    try {
      const location = await getCurrentLocation(settings, null)
      const res = triggerAlert({ deviceId: pending.deviceId, source: pending.source, location })
      if (res.error) {
        setMessage({ tone: 'warn', text: res.error })
      } else if (res.duplicate) {
        setMessage({ tone: 'warn', text: 'An alert is already open. No duplicate was created.' })
      } else {
        if (!settings.soundMuted) playAlertTone()
        onCreated?.(res.alert)
      }
    } finally {
      busyRef.current = false
      setBusy(false)
      setPending(null)
    }
  }, [pending, settings, triggerAlert, onCreated])

  return { start, confirm, cancel, pending, busy, message, setMessage }
}
