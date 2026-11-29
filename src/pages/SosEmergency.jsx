import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Card, { CardTitle } from '../components/ui/Card'
import Badge, { Simulated } from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Icon from '../components/ui/Icon'
import PageHeader from '../components/ui/PageHeader'
import StatusBadge from '../components/ui/StatusBadge'
import { Field, Select, TextInput, Toggle } from '../components/ui/Field'
import HoldButton from '../components/sos/HoldButton'
import AlertDetail from '../components/alerts/AlertDetail'
import DeviceGlyph from '../components/DeviceGlyph'
import { useApp } from '../context/AppContext'
import { DEMO_LOCATION_LABEL } from '../data/constants'
import { useSosWorkflow } from '../hooks/useSosWorkflow'
import { useSpeechRecognition } from '../hooks/useSpeechRecognition'
import { isAudioSupported, primeAudio, stopAlertTone } from '../utils/alertSound'
import { describeLocation, displayAlertId, formatDate, formatDuration, formatTime, normalizePhrase } from '../utils/format'

/** True when any recognized or typed text contains the device's secret phrase. */
function matchesVoiceCode(candidates, code) {
  const target = normalizePhrase(code)
  return Boolean(target) && candidates.some((t) => normalizePhrase(t).includes(target))
}

export default function SosEmergency() {
  const {
    devices,
    contacts,
    settings,
    updateSettings,
    openAlert,
    acknowledgeAlert,
    resolveAlert,
    cancelAlert,
  } = useApp()

  const activeDevices = devices.filter((d) => d.status === 'active')
  const [deviceId, setDeviceId] = useState(activeDevices[0]?.id || '')
  const [testMode, setTestMode] = useState(false)
  const sos = useSosWorkflow()
  const { message, setMessage } = sos
  const speech = useSpeechRecognition()
  const [revealCode, setRevealCode] = useState(false)
  const [phrase, setPhrase] = useState('')
  const [pin, setPin] = useState('')
  const [pinError, setPinError] = useState('')
  const [, forceTick] = useState(0)
  const [wakeLockState, setWakeLockState] = useState('off')

  const selected = devices.find((d) => d.id === deviceId && d.status === 'active') || activeDevices[0]

  // Keep the elapsed timer fresh while an alert is open.
  useEffect(() => {
    if (!openAlert) return undefined
    const t = setInterval(() => forceTick((n) => n + 1), 1000)
    return () => clearInterval(t)
  }, [openAlert])

  // The location is a fixed demo point, so no periodic location requests are made.
  const alertId = openAlert?.id

  // Ask the browser to keep the screen on during an alert (where supported).
  useEffect(() => {
    if (!alertId || !('wakeLock' in navigator)) return undefined
    let lock = null
    let released = false
    navigator.wakeLock
      .request('screen')
      .then((l) => {
        if (released) {
          l.release()
          return
        }
        lock = l
        setWakeLockState('on')
      })
      .catch(() => setWakeLockState('unavailable'))
    return () => {
      released = true
      lock?.release().catch(() => {})
      setWakeLockState('off')
    }
  }, [alertId])

  const runTrigger = (source) => sos.start(selected?.id, source, { testMode })

  // A matching phrase runs the same workflow as the SOS button (confirmation, location, alert).
  function checkPhrase(candidates) {
    if (!selected?.voiceCode) return
    if (matchesVoiceCode(candidates, selected.voiceCode)) {
      setPhrase('')
      runTrigger('voice_code')
    } else {
      setMessage({ tone: 'warn', text: 'Phrase not recognized. No alert was created.' })
    }
  }

  function submitVoice(e) {
    e.preventDefault()
    checkPhrase([phrase])
  }

  const firstPoint = describeLocation(openAlert?.locations[0])

  // Mute stops any tone that is playing. Unmute happens on a click, which also unlocks audio.
  function setSoundOn(on) {
    updateSettings({ soundMuted: !on })
    if (on) primeAudio()
    else stopAlertTone()
  }

  function submitCancel(e) {
    e.preventDefault()
    const res = cancelAlert(openAlert.id, pin, 'Cancelled with PIN.')
    if (!res.ok) {
      setPinError(res.error)
      return
    }
    setPin('')
    setPinError('')
    setMessage({ tone: 'ok', text: 'Alert cancelled. Contacts received a simulated cancellation message.' })
  }

  const tone = { neon: 'border-neon/40 bg-neon/10 text-neon', warn: 'border-warn/40 bg-warn/10 text-warn', ok: 'border-ok/40 bg-ok/10 text-ok' }

  return (
    <div>
      <PageHeader
        title="SOS Emergency"
        subtitle="A virtual wearable. Hold the button for the set time to simulate a discreet SOS press."
        actions={<Simulated>Virtual device</Simulated>}
      />

      {message && (
        <div role="status" className={`fade-up mb-5 flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${tone[message.tone]}`}>
          <span>{message.text}</span>
          <button type="button" onClick={() => setMessage(null)} aria-label="Dismiss message" className="shrink-0 opacity-70 hover:opacity-100">
            <Icon name="close" className="h-4 w-4" />
          </button>
        </div>
      )}

      {openAlert ? (
        <div className="space-y-6">
          <Card className="glow-alert border-alert/50">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <span className="relative grid h-14 w-14 place-items-center">
                  <span className="pulse-ring absolute inset-0 rounded-full bg-alert/40" />
                  <span className="relative grid h-14 w-14 place-items-center rounded-full border border-alert bg-alert/15 text-alert">
                    <Icon name="alert" className="h-7 w-7" />
                  </span>
                </span>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-alert">Status</p>
                  <p className="text-xl font-semibold text-silver-100">SOS Alert Activated</p>
                  <p className="text-sm text-silver-400">
                    {formatDuration(openAlert.startedAt)} elapsed | {contacts.length} simulated message
                    {contacts.length === 1 ? '' : 's'} per update
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 self-start sm:self-auto">
                {isAudioSupported() && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSoundOn(settings.soundMuted)}
                    aria-pressed={settings.soundMuted}
                    aria-label={settings.soundMuted ? 'Unmute alert sound' : 'Mute alert sound'}
                  >
                    {settings.soundMuted ? 'Unmute sound' : 'Mute sound'}
                  </Button>
                )}
                <StatusBadge status={openAlert.status} />
              </div>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ['Alert ID', <span key="id" className="font-mono text-neon">{displayAlertId(openAlert)}</span>],
                ['Date', formatDate(openAlert.startedAt)],
                ['Time', formatTime(openAlert.startedAt)],
                ['Coordinates', <span key="c" className="font-mono">{firstPoint.coords}</span>],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg border border-ink-600 bg-ink-900/60 px-3 py-2">
                  <dt className="text-[11px] uppercase tracking-wider text-silver-500">{label}</dt>
                  <dd className="mt-0.5 break-words text-sm text-silver-100">{value}</dd>
                </div>
              ))}
            </dl>
            <p
              className={`mt-3 rounded-lg border px-3 py-2 text-xs ${
                firstPoint.simulated ? 'border-warn/40 bg-warn/10 text-warn' : 'border-ok/40 bg-ok/10 text-ok'
              }`}
            >
              {firstPoint.simulated
                ? `${DEMO_LOCATION_LABEL}: these are not your real coordinates. ${firstPoint.reason}`
                : `Coordinates recorded by an earlier version of this demo (${firstPoint.source}). Stored in this browser only.`}
            </p>
            <p className="mt-3 rounded-lg border border-ink-600 bg-ink-900/60 px-3 py-2 text-xs text-silver-400">
              This is a demo alert. No SMS was sent, and police or emergency services were not notified. The location is a
              fixed simulated point, not your real-time position
              {wakeLockState === 'on' ? ' (screen wake lock on).' : '.'}
            </p>
          </Card>

          <Card>
            <CardTitle icon={<Icon name="shield" className="h-4 w-4" />}>Alert details</CardTitle>
            <AlertDetail alert={openAlert} />
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardTitle icon={<Icon name="shield" className="h-4 w-4" />}>Cancel with PIN</CardTitle>
              <p className="mb-3 text-sm text-silver-400">
                Enter your PIN if this was a mistake or you are safe. Contacts are told the alert was cancelled.
              </p>
              <form onSubmit={submitCancel} className="space-y-3" noValidate>
                <Field label="PIN" error={pinError} hint="Demo PIN is 1234 until you change it in Settings.">
                  <TextInput
                    type="password"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={6}
                    value={pin}
                    onChange={(e) => {
                      setPin(e.target.value.replace(/\D/g, ''))
                      setPinError('')
                    }}
                    placeholder="4 to 6 digits"
                  />
                </Field>
                <Button type="submit" variant="danger" disabled={pin.length < 4}>
                  Cancel alert
                </Button>
              </form>
            </Card>

            <Card>
              <CardTitle icon={<Icon name="flask" className="h-4 w-4" />} action={<Simulated>Demo controls</Simulated>}>
                Simulate responders
              </CardTitle>
              <p className="mb-4 text-sm text-silver-400">
                Nobody is really watching this alert. Use these controls to show how a contact or operator would respond.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  disabled={openAlert.status !== 'active'}
                  onClick={() => acknowledgeAlert(openAlert.id, `${contacts[0]?.name || 'Contact'} (demo)`)}
                >
                  <Icon name="check" className="h-4 w-4" /> Contact acknowledges
                </Button>
                <Button
                  variant="primary"
                  onClick={() => {
                    resolveAlert(openAlert.id, 'Operator (demo)', 'Marked resolved in the demo.')
                    setMessage({ tone: 'ok', text: 'Alert resolved in the demo. It now appears in Alert History.' })
                  }}
                >
                  <Icon name="shield" className="h-4 w-4" /> Operator resolves
                </Button>
              </div>
            </Card>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-5">
          <Card className="bg-grid lg:col-span-3">
            <div className="flex flex-col items-center py-4">
              <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
                <Badge tone={testMode ? 'neon' : 'alert'}>{testMode ? 'Test mode: no alert will be created' : 'Live demo mode'}</Badge>
                {selected && (
                  <Badge tone="silver">
                    <DeviceGlyph type={selected.type} className="h-4 w-4" /> {selected.name}
                  </Badge>
                )}
              </div>

              {selected ? (
                <HoldButton
                  seconds={settings.holdSeconds}
                  onComplete={() => runTrigger('button')}
                  tone={testMode ? 'neon' : 'alert'}
                  sublabel={`Hold ${settings.holdSeconds} s`}
                />
              ) : (
                <div className="py-10 text-center">
                  <p className="text-sm text-silver-300">No active device available.</p>
                  <Link to="/devices" className="mt-2 inline-block text-sm text-neon hover:underline">
                    Go to Device Management
                  </Link>
                </div>
              )}

              <p className="mt-4 max-w-sm text-center text-xs text-silver-500">
                A short tap does nothing. Completing the hold activates the alert immediately. Keyboard: hold Space or Enter.
              </p>
            </div>
          </Card>

          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardTitle icon={<Icon name="device" className="h-4 w-4" />}>Trigger setup</CardTitle>
              <div className="space-y-4">
                <Field label="Virtual device">
                  <Select value={selected?.id || ''} onChange={(e) => setDeviceId(e.target.value)}>
                    {activeDevices.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Toggle
                  checked={testMode}
                  onChange={setTestMode}
                  label="Test mode"
                  description="Runs the trigger without creating an alert."
                />
                <Toggle
                  checked={!settings.soundMuted}
                  onChange={setSoundOn}
                  label="Alert sound"
                  description={
                    isAudioSupported()
                      ? 'Plays a short tone in this browser when a demo alert is created. Off = muted.'
                      : 'Not supported in this browser.'
                  }
                />
                <Field label="Location source" hint="Browser location permission is never requested.">
                  <p className="rounded-lg border border-warn/40 bg-warn/10 px-3 py-2 text-xs text-warn">{DEMO_LOCATION_LABEL}</p>
                </Field>
              </div>
            </Card>

            <Card>
              <CardTitle icon={<Icon name="mic" className="h-4 w-4" />} action={<Simulated>Concept</Simulated>}>
                Voice code
              </CardTitle>
              {selected?.voiceCode ? (
                <div className="space-y-4">
                  <p className="text-xs text-silver-500">
                    Say or type the secret phrase to run the same SOS steps. The sample bracelet uses the default phrase. Press
                    Show to see it, or change it in Device Management.
                  </p>
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-ink-600 bg-ink-900/60 px-3 py-2">
                    <span className="text-xs text-silver-500">
                      Secret phrase:{' '}
                      <span className="font-mono text-silver-300" data-testid="voice-code-value">
                        {revealCode ? selected.voiceCode : '\u2022'.repeat(Math.min(12, selected.voiceCode.length))}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setRevealCode((v) => !v)}
                      className="shrink-0 text-xs text-neon hover:underline"
                    >
                      {revealCode ? 'Hide' : 'Show'}
                    </button>
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-medium uppercase tracking-wider text-silver-400">Speak (browser speech recognition)</p>
                    {speech.supported ? (
                      <>
                        <Button
                          variant="secondary"
                          onClick={() => (speech.listening ? speech.stop() : speech.listen(checkPhrase))}
                        >
                          <Icon name="mic" className="h-4 w-4" /> {speech.listening ? 'Listening... tap to stop' : 'Listen for voice code'}
                        </Button>
                        {speech.heard && <p className="mt-2 text-xs text-silver-400">Heard: "{speech.heard}"</p>}
                        {speech.error && <p className="mt-2 text-xs text-warn">{speech.error}</p>}
                        <p className="mt-2 text-[11px] text-silver-500">
                          Concept demo using the browser&apos;s speech service, which may process audio online. It only listens while
                          this page is open and you press the button.
                        </p>
                      </>
                    ) : (
                      <p className="text-xs text-silver-500">Speech recognition is not supported in this browser. Use the typed phrase below.</p>
                    )}
                  </div>

                  <form onSubmit={submitVoice} className="space-y-3">
                    <p className="text-xs font-medium uppercase tracking-wider text-silver-400">Typed phrase test (fallback)</p>
                    <TextInput
                      type={revealCode ? 'text' : 'password'}
                      value={phrase}
                      onChange={(e) => setPhrase(e.target.value)}
                      placeholder="Type the voice code"
                      aria-label="Typed voice code phrase"
                      autoComplete="off"
                    />
                    <Button type="submit" variant="secondary" disabled={!phrase.trim()}>
                      Test phrase
                    </Button>
                  </form>
                </div>
              ) : (
                <p className="text-sm text-silver-500">
                  This device has no voice code. Set one in{' '}
                  <Link to="/devices" className="text-neon hover:underline">
                    Device Management
                  </Link>
                  .
                </p>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
