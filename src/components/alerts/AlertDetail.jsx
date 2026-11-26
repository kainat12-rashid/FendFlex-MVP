import TrailMap from './TrailMap'
import StatusBadge from '../ui/StatusBadge'
import { Simulated } from '../ui/Badge'
import { describeLocation, displayAlertId, formatDate, formatDuration, formatTime } from '../../utils/format'

const EVENT_LABEL = {
  created: 'Alert created',
  acknowledged: 'Acknowledged',
  resolved: 'Resolved',
  cancelled: 'Cancelled by owner (PIN)',
}

const SOURCE_LABEL = { button: 'SOS button (virtual device)', voice_code: 'Voice code (simulated)' }

function Item({ label, children }) {
  return (
    <div>
      <dt className="text-[11px] font-medium uppercase tracking-wider text-silver-500">{label}</dt>
      <dd className="mt-0.5 break-words text-sm text-silver-100">{children}</dd>
    </div>
  )
}

export default function AlertDetail({ alert }) {
  const first = describeLocation(alert.locations[0])
  return (
    <div className="space-y-5">
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl border border-ink-600 bg-ink-900/60 p-4 sm:grid-cols-4">
        <Item label="Alert ID">
          <span className="font-mono text-neon">{displayAlertId(alert)}</span>
        </Item>
        <Item label="Status">
          <StatusBadge status={alert.status} />
        </Item>
        <Item label="Date">{formatDate(alert.startedAt)}</Item>
        <Item label="Time">{formatTime(alert.startedAt)}</Item>
        <Item label="Coordinates">
          <span className="font-mono">{first.coords}</span>
        </Item>
        <Item label="Location source">
          <span className={first.simulated ? 'text-warn' : ''}>{first.source}</span>
          {first.reason && <span className="block text-xs text-silver-500">{first.reason}</span>}
        </Item>
        <Item label="Device">{alert.deviceName}</Item>
        <Item label="Trigger / duration">
          {SOURCE_LABEL[alert.triggerSource] || alert.triggerSource}
          <span className="block text-xs text-silver-500">{formatDuration(alert.startedAt, alert.endedAt)}</span>
        </Item>
      </dl>

      <TrailMap points={alert.locations} />

      <div className="grid gap-5 lg:grid-cols-2">
        <div>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-silver-400">Timeline</h4>
          <ol className="relative space-y-4 border-l border-ink-500 pl-5">
            {alert.events.map((e, i) => (
              <li key={i} className="relative">
                <span className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full border-2 border-neon bg-ink-900" />
                <p className="text-sm font-medium text-silver-100">{EVENT_LABEL[e.type] || e.type}</p>
                <p className="text-xs text-silver-500">
                  {e.actor} | {formatTime(e.at)}
                </p>
                {e.note && <p className="mt-0.5 text-xs text-silver-300">{e.note}</p>}
              </li>
            ))}
          </ol>
        </div>

        <div>
          <h4 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-silver-400">
            Simulated SMS log <Simulated />
          </h4>
          {alert.notifications.length === 0 ? (
            <p className="text-xs text-silver-500">No messages. This account has no contacts.</p>
          ) : (
            <ul className="max-h-64 space-y-2 overflow-y-auto pr-1">
              {alert.notifications.map((n) => (
                <li key={n.id} className="rounded-lg border border-ink-600 bg-ink-900/70 p-2.5">
                  <p className="text-xs font-medium text-silver-300">
                    To: {n.contactName} <span className="text-silver-500">| {formatTime(n.at)}</span>
                  </p>
                  <p className="mt-0.5 text-xs text-silver-500">{n.message}</p>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-2 text-[11px] text-silver-500">
            These records are stored in this browser only. No real SMS was sent.
          </p>
        </div>
      </div>
    </div>
  )
}
