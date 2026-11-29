import { useCallback, useEffect, useState } from 'react'
import { useApp } from '../context/AppContext'
import { getDemoLocation } from '../utils/location'
import { playAlertTone, primeAudio } from '../utils/alertSound'

/**
 * Shared SOS workflow used by the Dashboard quick button, the SOS button and the voice code.
 *   start() -> checks the device, then immediately creates the alert with the fixed demo
 *              location (or runs a test) and plays the alert tone. No confirmation step.
 * Nothing is sent anywhere. The alert is stored in localStorage only.
 */
export function useSosWorkflow({ onCreated } = {}) {
  const { devices, settings, triggerAlert } = useApp()
  const [message, setMessage] = useState(null) // { tone, text }

  // Browsers only allow audio after a user gesture. Unlock it on any press or key, so the
  // tone can play when the hold completes or a phrase is recognised.
  useEffect(() => {
    const unlock = () => primeAudio()
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('keydown', unlock)
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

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
      const res = triggerAlert({ deviceId: device.id, source, location: getDemoLocation() })
      if (res.error) {
        setMessage({ tone: 'warn', text: res.error })
      } else if (res.duplicate) {
        setMessage({ tone: 'warn', text: 'An alert is already open. No duplicate was created.' })
      } else {
        if (!settings.soundMuted) playAlertTone()
        onCreated?.(res.alert)
      }
    },
    [devices, settings.soundMuted, triggerAlert, onCreated],
  )

  return { start, message, setMessage }
}
