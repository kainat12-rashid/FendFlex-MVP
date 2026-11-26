import { useState } from 'react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Icon from '../components/ui/Icon'
import Modal from '../components/ui/Modal'
import PageHeader from '../components/ui/PageHeader'
import EmptyState from '../components/ui/EmptyState'
import Badge, { Simulated } from '../components/ui/Badge'
import { Field, Select, TextInput } from '../components/ui/Field'
import DeviceGlyph from '../components/DeviceGlyph'
import { useApp } from '../context/AppContext'
import { DEFAULT_VOICE_CODE, DEVICE_TYPES } from '../data/constants'
import { formatDateTime } from '../utils/format'

const EMPTY = { name: '', type: 'bracelet', voiceCode: '' }

function DeviceForm({ initial, onSubmit, onCancel, isEdit }) {
  const [form, setForm] = useState(initial)
  const [errors, setErrors] = useState({})
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  function submit(e) {
    e.preventDefault()
    const next = {}
    if (!form.name.trim()) next.name = 'Give the device a name.'
    const code = form.voiceCode.trim()
    if (code && code.split(/\s+/).length < 2) {
      next.voiceCode = `Use a phrase of at least two words, e.g. "${DEFAULT_VOICE_CODE}".`
    } else if (code && !/^[\p{L}\s'-]+$/u.test(code)) {
      next.voiceCode = 'Use letters and spaces only, so speech recognition can match it.'
    }
    setErrors(next)
    if (Object.keys(next).length === 0) {
      onSubmit({ name: form.name.trim(), type: form.type, voiceCode: form.voiceCode.trim() })
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <Field label="Device name" error={errors.name}>
        <TextInput value={form.name} onChange={set('name')} placeholder="e.g. Night Walk Ring" autoFocus />
      </Field>
      <Field label="Form factor" hint="Illustrative concept only. Not a real product.">
        <Select value={form.type} onChange={set('type')} disabled={isEdit}>
          {DEVICE_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </Select>
      </Field>
      <Field
        label="Secret voice code (optional)"
        error={errors.voiceCode}
        hint={`Simulated concept. At least two words, letters only. The sample bracelet uses "${DEFAULT_VOICE_CODE}". Test it on the SOS page by speaking (where supported) or typing. Stored unencrypted in this browser, so do not use a real password.`}
      >
        <TextInput type="password" value={form.voiceCode} onChange={set('voiceCode')} placeholder={`e.g. ${DEFAULT_VOICE_CODE}`} autoComplete="off" maxLength={60} />
      </Field>
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          {isEdit ? 'Save changes' : 'Register device'}
        </Button>
      </div>
    </form>
  )
}

function batteryTone(level) {
  if (level <= 20) return 'bg-alert'
  if (level <= 40) return 'bg-warn'
  return 'bg-ok'
}

export default function Devices() {
  const { devices, addDevice, updateDevice, removeDevice } = useApp()
  const [editing, setEditing] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [notice, setNotice] = useState('')

  function handleSubmit(data) {
    if (editing === 'new') addDevice(data)
    else updateDevice(editing.id, { name: data.name, voiceCode: data.voiceCode })
    setEditing(null)
  }

  function handleDelete() {
    const res = removeDevice(confirmDelete.id)
    setNotice(res.ok ? '' : res.error)
    setConfirmDelete(null)
  }

  return (
    <div>
      <PageHeader
        title="Device Management"
        subtitle="Sample bracelet, keychain and ring devices are simulations. No physical hardware is connected, and battery values are simulated."
        actions={
          <Button variant="primary" onClick={() => setEditing('new')}>
            <Icon name="plus" /> Register device
          </Button>
        }
      />

      {notice && (
        <div role="alert" className="mb-4 rounded-xl border border-alert/40 bg-alert/10 px-4 py-3 text-sm text-alert">
          {notice}
        </div>
      )}

      {devices.length === 0 ? (
        <EmptyState
          title="No devices registered"
          message="Register a virtual device to use the SOS panel."
          action={
            <Button variant="primary" onClick={() => setEditing('new')}>
              <Icon name="plus" /> Register a device
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {devices.map((d) => {
            const typeLabel = DEVICE_TYPES.find((t) => t.value === d.type)?.label
            const active = d.status === 'active'
            return (
              <li key={d.id} className="fade-up">
                <Card className="flex h-full flex-col">
                  <div className="flex items-start gap-4">
                    <span className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl border bg-ink-900 ${active ? 'border-neon/40 text-neon' : 'border-ink-500 text-silver-500'}`}>
                      <DeviceGlyph type={d.type} className="h-10 w-10" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-silver-100">{d.name}</p>
                      <p className="text-xs text-silver-500">{typeLabel}</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <Badge tone={active ? 'ok' : 'silver'}>{active ? 'Enabled' : 'Disabled'}</Badge>
                        <Simulated>{d.sample ? 'Sample simulation' : 'Simulated device'}</Simulated>
                      </div>
                    </div>
                  </div>

                  <dl className="mt-5 space-y-3 text-sm">
                    <div>
                      <div className="mb-1 flex justify-between text-xs text-silver-500">
                        <dt className="flex items-center gap-1.5">
                          <Icon name="battery" className="h-4 w-4" /> Battery (simulated)
                        </dt>
                        <dd className="font-mono text-silver-300">{d.battery}%</dd>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-ink-600">
                        <div className={`h-full rounded-full ${batteryTone(d.battery)}`} style={{ width: `${d.battery}%` }} />
                      </div>
                    </div>
                    <div className="flex justify-between text-xs text-silver-500">
                      <dt className="flex items-center gap-1.5">
                        <Icon name="mic" className="h-4 w-4" /> Voice code
                      </dt>
                      <dd className="text-silver-300">{d.voiceCode ? 'Configured' : 'Not set'}</dd>
                    </div>
                    <div className="flex justify-between text-xs text-silver-500">
                      <dt className="flex items-center gap-1.5">
                        <Icon name="clock" className="h-4 w-4" /> Registered
                      </dt>
                      <dd className="text-silver-300">{formatDateTime(d.addedAt)}</dd>
                    </div>
                  </dl>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-ink-600/70 pt-4">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => updateDevice(d.id, { status: active ? 'disabled' : 'active' })}
                    >
                      {active ? 'Disable' : 'Enable'}
                    </Button>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => setEditing(d)}>
                        <Icon name="edit" className="h-4 w-4" /> Edit
                      </Button>
                      <Button variant="ghost" size="sm" className="hover:text-alert" onClick={() => setConfirmDelete(d)}>
                        <Icon name="trash" className="h-4 w-4" />
                        <span className="sr-only">Remove {d.name}</span>
                      </Button>
                    </div>
                  </div>
                </Card>
              </li>
            )
          })}
        </ul>
      )}

      <Card className="mt-8 border-dashed">
        <p className="text-sm font-medium text-silver-300">Future hardware</p>
        <p className="mt-1 text-xs text-silver-500">
          Physical bracelets, keychains, rings, necklaces, hairpins and children&apos;s watches are product concepts. No
          Bluetooth or cellular pairing exists in this prototype.
        </p>
      </Card>

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={editing === 'new' ? 'Register virtual device' : 'Edit device'}>
        {editing && (
          <DeviceForm
            initial={editing === 'new' ? EMPTY : { name: editing.name, type: editing.type, voiceCode: editing.voiceCode || '' }}
            isEdit={editing !== 'new'}
            onSubmit={handleSubmit}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>

      <Modal open={Boolean(confirmDelete)} onClose={() => setConfirmDelete(null)} title="Remove device?">
        <p className="text-sm text-silver-300">{confirmDelete?.name} will be removed. Past alerts keep its name.</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirmDelete(null)}>
            Keep
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Remove
          </Button>
        </div>
      </Modal>
    </div>
  )
}
