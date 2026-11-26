import { useState } from 'react'
import Card, { CardTitle } from '../components/ui/Card'
import Button from '../components/ui/Button'
import Icon from '../components/ui/Icon'
import Modal from '../components/ui/Modal'
import PageHeader from '../components/ui/PageHeader'
import { Field, Select, TextArea, TextInput } from '../components/ui/Field'
import { useApp } from '../context/AppContext'
import { DEMO_LOCATION_PRESETS } from '../data/constants'
import { isValidPhone } from '../utils/format'

function ProfileCard() {
  const { profile, updateProfile } = useApp()
  const [form, setForm] = useState({
    name: profile.name,
    phone: profile.phone,
    medicalNote: profile.medicalNote || '',
  })
  const [errors, setErrors] = useState({})
  const [saved, setSaved] = useState(false)
  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setSaved(false)
  }

  function submit(e) {
    e.preventDefault()
    const next = {}
    if (!form.name.trim()) next.name = 'Name is required.'
    if (form.phone.trim() && !isValidPhone(form.phone)) next.phone = 'Enter a valid phone number.'
    setErrors(next)
    if (Object.keys(next).length === 0) {
      updateProfile({ name: form.name.trim(), phone: form.phone.trim(), medicalNote: form.medicalNote.trim() })
      setSaved(true)
    }
  }

  return (
    <Card>
      <CardTitle icon={<Icon name="contacts" className="h-4 w-4" />}>Profile</CardTitle>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Name" error={errors.name}>
          <TextInput value={form.name} onChange={set('name')} />
        </Field>
        <Field label="Phone" error={errors.phone}>
          <TextInput value={form.phone} onChange={set('phone')} inputMode="tel" />
        </Field>
        <Field label="Medical note (optional)" hint="Shown in simulated messages only if you extend the demo. Keep it short.">
          <TextArea value={form.medicalNote} onChange={set('medicalNote')} maxLength={200} />
        </Field>
        <div className="flex items-center gap-3">
          <Button type="submit" variant="primary">
            Save profile
          </Button>
          {saved && <span className="text-xs text-ok">Saved</span>}
        </div>
      </form>
    </Card>
  )
}

function PinCard() {
  const { changePin } = useApp()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [status, setStatus] = useState(null)

  function submit(e) {
    e.preventDefault()
    const res = changePin(current, next)
    if (res.ok) {
      setStatus({ ok: true, text: 'PIN updated.' })
      setCurrent('')
      setNext('')
    } else {
      setStatus({ ok: false, text: res.error })
    }
  }

  const digits = (setter) => (e) => {
    setter(e.target.value.replace(/\D/g, ''))
    setStatus(null)
  }

  return (
    <Card>
      <CardTitle icon={<Icon name="shield" className="h-4 w-4" />}>Cancel PIN</CardTitle>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Current PIN">
          <TextInput type="password" inputMode="numeric" maxLength={6} value={current} onChange={digits(setCurrent)} autoComplete="off" />
        </Field>
        <Field label="New PIN" hint="4 to 6 digits.">
          <TextInput type="password" inputMode="numeric" maxLength={6} value={next} onChange={digits(setNext)} autoComplete="off" />
        </Field>
        <div className="flex items-center gap-3">
          <Button type="submit" variant="secondary" disabled={current.length < 4 || next.length < 4}>
            Change PIN
          </Button>
          {status && <span className={`text-xs ${status.ok ? 'text-ok' : 'text-alert'}`}>{status.text}</span>}
        </div>
        <p className="text-xs text-silver-500">
          Demo only: the PIN is kept in this browser&apos;s localStorage without encryption. Do not reuse a real PIN.
        </p>
      </form>
    </Card>
  )
}

function SafetyCard() {
  const { settings, updateSettings } = useApp()
  return (
    <Card>
      <CardTitle icon={<Icon name="signal" className="h-4 w-4" />}>Trigger and location</CardTitle>
      <div className="space-y-4">
        <Field label={`Hold time: ${settings.holdSeconds} s`} hint="How long the SOS button must be held.">
          <input
            type="range"
            min="1"
            max="5"
            step="0.5"
            value={settings.holdSeconds}
            onChange={(e) => updateSettings({ holdSeconds: Number(e.target.value) })}
            className="w-full accent-cyan-400"
          />
        </Field>
        <Field label={`Location update every ${settings.locationIntervalSeconds} s`} hint="Used while an alert is open and the SOS page is visible.">
          <input
            type="range"
            min="3"
            max="15"
            step="1"
            value={settings.locationIntervalSeconds}
            onChange={(e) => updateSettings({ locationIntervalSeconds: Number(e.target.value) })}
            className="w-full accent-cyan-400"
          />
        </Field>
        <Field
          label="Location source"
          hint="Browser GPS asks for permission when SOS is activated. If it is denied or unavailable, a labelled demo location is used."
        >
          <Select value={settings.locationMode} onChange={(e) => updateSettings({ locationMode: e.target.value })}>
            <option value="browser">Browser GPS, demo fallback</option>
            <option value="demo">Demo location only (simulated)</option>
          </Select>
        </Field>
        <Field label={settings.locationMode === 'browser' ? 'Fallback demo place' : 'Demo place'}>
          <Select value={settings.demoLocationIndex} onChange={(e) => updateSettings({ demoLocationIndex: Number(e.target.value) })}>
            {DEMO_LOCATION_PRESETS.map((p, i) => (
              <option key={p.name} value={i}>
                {p.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>
    </Card>
  )
}

function DataCard() {
  const { resetDemo } = useApp()
  const [confirm, setConfirm] = useState(false)
  return (
    <Card>
      <CardTitle icon={<Icon name="refresh" className="h-4 w-4" />}>Demo data</CardTitle>
      <p className="text-sm text-silver-400">
        All data lives in this browser&apos;s localStorage. Resetting restores the sample profile, contacts, devices and alerts.
      </p>
      <Button variant="danger" className="mt-4" onClick={() => setConfirm(true)}>
        Reset demo data
      </Button>
      <Modal open={confirm} onClose={() => setConfirm(false)} title="Reset all demo data?">
        <p className="text-sm text-silver-300">Your changes to profile, contacts, devices, settings and alerts will be replaced by the sample data.</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirm(false)}>
            Keep my data
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              resetDemo()
              setConfirm(false)
            }}
          >
            Reset
          </Button>
        </div>
      </Modal>
    </Card>
  )
}

function AboutCard() {
  const rows = [
    ['Real', 'Interface, localStorage data, alert lifecycle, browser GPS coordinates (with your permission)'],
    ['Simulated', 'Wearable devices, SOS trigger, voice code, fallback demo location, SMS messages, responders, battery'],
    ['Not built', 'Physical hardware, real SMS or calls, emergency service connection'],
  ]
  return (
    <Card>
      <CardTitle icon={<Icon name="alert" className="h-4 w-4" />}>About this prototype</CardTitle>
      <dl className="space-y-3 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[6rem_1fr] gap-3">
            <dt className="font-mono text-xs uppercase tracking-wider text-neon">{k}</dt>
            <dd className="text-silver-400">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-xs text-silver-500">FendFlex MVP v0.1 (hackathon prototype). In an emergency, contact your local emergency number.</p>
    </Card>
  )
}

export default function Settings() {
  return (
    <div>
      <PageHeader title="Settings" subtitle="Profile, cancel PIN, trigger behaviour and demo data." />
      <div className="grid gap-6 lg:grid-cols-2">
        <ProfileCard />
        <PinCard />
        <SafetyCard />
        <div className="space-y-6">
          <DataCard />
          <AboutCard />
        </div>
      </div>
    </div>
  )
}
