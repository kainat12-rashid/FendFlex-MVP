import { useState } from 'react'
import { Link } from 'react-router-dom'
import Card, { CardTitle } from '../components/ui/Card'
import Badge, { Simulated } from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Icon from '../components/ui/Icon'
import Avatar from '../components/ui/Avatar'
import PageHeader from '../components/ui/PageHeader'
import StatusBadge from '../components/ui/StatusBadge'
import EmptyState from '../components/ui/EmptyState'
import { Select } from '../components/ui/Field'
import DeviceGlyph from '../components/DeviceGlyph'
import HoldButton from '../components/sos/HoldButton'
import { useApp } from '../context/AppContext'
import { useSosWorkflow } from '../hooks/useSosWorkflow'
import { DEMO_LOCATION_LABEL, DEVICE_TYPES } from '../data/constants'
import { describeLocation, formatDate, formatDuration, formatTime, timeAgo } from '../utils/format'

function greeting() {
  const h = new Date().getHours()
  if (h < 5) return 'Good night'
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

function Stat({ label, value, hint, icon, to }) {
  return (
    <Link to={to} className="group block" aria-label={`${label}: ${value}. Open details`}>
      <Card className="h-full transition-colors group-hover:border-neon/50">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-silver-500">{label}</p>
            <p className="mt-2 text-4xl font-semibold text-silver-100">{value}</p>
            <p className="mt-1 text-xs text-silver-500">{hint}</p>
          </div>
          <span className="rounded-xl border border-ink-500 bg-ink-900/70 p-2.5 text-neon">
            <Icon name={icon} />
          </span>
        </div>
      </Card>
    </Link>
  )
}

const SOURCE = { button: 'SOS button', voice_code: 'Voice code (simulated)' }

export default function Dashboard() {
  const { profile, contacts, devices, alerts, openAlert, settings } = useApp()
  // The alert is created immediately. The dashboard then shows its status, time and location.
  const sos = useSosWorkflow()
  const message = sos.message

  const activeDevices = devices.filter((d) => d.status === 'active')
  const [deviceId, setDeviceId] = useState('')
  const selected = activeDevices.find((d) => d.id === deviceId) || activeDevices[0]

  const resolved = alerts.filter((a) => a.status === 'resolved').length
  const cancelled = alerts.filter((a) => a.status === 'cancelled').length
  const recent = [...alerts].sort((a, b) => b.startedAt.localeCompare(a.startedAt)).slice(0, 5)

  function quickSos() {
    sos.start(selected?.id, 'button')
  }

  return (
    <div>
      <PageHeader
        title={`${greeting()}, ${profile.name.split(' ')[0]}`}
        subtitle="Your simulated FendFlex safety overview. All data is demo data stored in this browser."
      />

      {/* Status banner */}
      <Card
        className={`bg-grid fade-up mb-6 ${openAlert ? 'glow-alert border-alert/50' : ''}`}
        glow={!openAlert}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span
              className={`grid h-14 w-14 shrink-0 place-items-center rounded-full border ${
                openAlert ? 'border-alert bg-alert/15 text-alert' : 'border-neon/50 bg-neon/10 text-neon'
              }`}
            >
              <Icon name={openAlert ? 'alert' : 'shield'} className="h-7 w-7" />
            </span>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-silver-500">System status</p>
              <p className="text-lg font-semibold text-silver-100">
                {openAlert ? 'SOS Alert Activated' : 'No active alerts'}
              </p>
              <p className="text-sm text-silver-400">
                {openAlert
                  ? `Started ${timeAgo(openAlert.startedAt)} from ${openAlert.deviceName}`
                  : 'Your virtual devices are ready. Nothing is being shared.'}
              </p>
              {openAlert && (
                <p className="mt-1 text-xs text-silver-300" data-testid="dashboard-alert-info">
                  {formatDate(openAlert.startedAt)} {formatTime(openAlert.startedAt)} | {describeLocation(openAlert.locations[0]).coords} |{' '}
                  <span className="text-warn">{DEMO_LOCATION_LABEL}</span>
                </p>
              )}
            </div>
          </div>
          {openAlert && (
            <Link to="/sos">
              <Button variant="danger">Manage active alert</Button>
            </Link>
          )}
        </div>
      </Card>

      {/* Counts */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat label="Emergency contacts" value={contacts.length} hint="of 5 allowed in this MVP" icon="contacts" to="/contacts" />
        <Stat
          label="Total alerts"
          value={alerts.length}
          hint={`${resolved} resolved, ${cancelled} cancelled${openAlert ? ', 1 open' : ''}`}
          icon="history"
          to="/history"
        />
        <Stat
          label="Devices"
          value={`${activeDevices.length}/${devices.length}`}
          hint="enabled virtual devices"
          icon="device"
          to="/devices"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Quick SOS */}
          <Card>
            <CardTitle icon={<Icon name="sos" className="h-4 w-4" />} action={<Simulated>Virtual device</Simulated>}>
              Quick SOS
            </CardTitle>
            {openAlert ? (
              <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-silver-400">An alert is already open. Use the SOS page to cancel or follow it.</p>
                <Link to="/sos">
                  <Button variant="danger">Go to SOS page</Button>
                </Link>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-6 sm:flex-row">
                <HoldButton size={168} seconds={settings.holdSeconds} sublabel={`Hold ${settings.holdSeconds} s`} onComplete={quickSos} disabled={!selected} />
                <div className="w-full flex-1 space-y-3">
                  {selected ? (
                    <>
                      <label className="block">
                        <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-silver-400">Trigger from</span>
                        <Select value={selected.id} onChange={(e) => setDeviceId(e.target.value)}>
                          {activeDevices.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name}
                            </option>
                          ))}
                        </Select>
                      </label>
                      <p className="text-xs text-silver-500">
                        Hold the button to activate the alert immediately. Contacts get simulated messages only. Nothing real is sent.
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-silver-400">
                      No enabled device.{' '}
                      <Link to="/devices" className="text-neon hover:underline">
                        Enable one
                      </Link>{' '}
                      to use Quick SOS.
                    </p>
                  )}
                  {message && (
                    <p role="status" className="rounded-lg border border-warn/40 bg-warn/10 px-3 py-2 text-xs text-warn">
                      {message.text}
                    </p>
                  )}
                </div>
              </div>
            )}
          </Card>

          {/* Recent activity */}
          <Card>
            <CardTitle
              icon={<Icon name="history" className="h-4 w-4" />}
              action={
                <Link to="/history" className="text-xs text-neon hover:underline">
                  View all
                </Link>
              }
            >
              Recent emergency activity
            </CardTitle>
            {recent.length === 0 ? (
              <EmptyState title="No activity yet" message="Hold the SOS button to create a simulated alert." />
            ) : (
              <ul className="divide-y divide-ink-600/70">
                {recent.map((a) => (
                  <li key={a.id}>
                    <Link to="/history" className="flex flex-wrap items-center justify-between gap-2 rounded-lg py-3 transition-colors hover:bg-ink-700/40">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-silver-100">{a.deviceName}</p>
                        <p className="text-xs text-silver-500">
                          {timeAgo(a.startedAt)} | {SOURCE[a.triggerSource] || a.triggerSource} | {formatDuration(a.startedAt, a.endedAt)}
                        </p>
                      </div>
                      <StatusBadge status={a.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          {/* Profile */}
          <Card>
            <CardTitle icon={<Icon name="contacts" className="h-4 w-4" />}>Profile</CardTitle>
            <div className="flex items-center gap-3">
              <Avatar name={profile.name} className="h-14 w-14 text-lg" />
              <div className="min-w-0">
                <p className="truncate font-semibold text-silver-100">{profile.name}</p>
                <p className="truncate text-xs text-silver-500">{profile.email}</p>
              </div>
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-silver-500">Phone</dt>
                <dd className="text-silver-300">{profile.phone || 'Not set'}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-silver-500">Cancel PIN</dt>
                <dd className="text-silver-300">{profile.pin ? 'Set' : 'Not set'}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-silver-500">Medical note</dt>
                <dd className="truncate text-right text-silver-300">{profile.medicalNote || 'None'}</dd>
              </div>
            </dl>
            <Link to="/settings" className="mt-4 block">
              <Button variant="secondary" className="w-full">
                <Icon name="edit" className="h-4 w-4" /> Edit profile
              </Button>
            </Link>
          </Card>

          {/* Device connection */}
          <Card>
            <CardTitle
              icon={<Icon name="signal" className="h-4 w-4" />}
              action={<Simulated>Simulated</Simulated>}
            >
              Device connection
            </CardTitle>
            <p className="mb-3 rounded-lg border border-dashed border-warn/40 bg-warn/5 px-3 py-2 text-xs text-warn">
              Simulated status. No physical wearable is connected or paired.
            </p>
            {devices.length === 0 ? (
              <p className="text-sm text-silver-500">No devices registered.</p>
            ) : (
              <ul className="space-y-3">
                {devices.map((d) => {
                  const on = d.status === 'active'
                  return (
                    <li key={d.id} className="flex items-center gap-3">
                      <span className={on ? 'text-neon' : 'text-silver-500'}>
                        <DeviceGlyph type={d.type} className="h-8 w-8" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm text-silver-100">{d.name}</p>
                        <p className="text-xs text-silver-500">
                          {DEVICE_TYPES.find((t) => t.value === d.type)?.label} | battery {d.battery}% (simulated)
                        </p>
                      </div>
                      <Badge tone={on ? 'ok' : 'silver'}>{on ? 'Connected (sim.)' : 'Disabled'}</Badge>
                    </li>
                  )
                })}
              </ul>
            )}
            <Link to="/devices" className="mt-4 block text-xs text-neon hover:underline">
              Manage devices
            </Link>
          </Card>
        </div>
      </div>
    </div>
  )
}
