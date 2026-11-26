import { useMemo, useState } from 'react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Icon from '../components/ui/Icon'
import Modal from '../components/ui/Modal'
import PageHeader from '../components/ui/PageHeader'
import StatusBadge from '../components/ui/StatusBadge'
import EmptyState from '../components/ui/EmptyState'
import AlertDetail from '../components/alerts/AlertDetail'
import { useApp } from '../context/AppContext'
import { describeLocation, displayAlertId, formatDate, formatTime } from '../utils/format'

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'acknowledged', label: 'Acknowledged' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'cancelled', label: 'Cancelled' },
]

const SOURCE = { button: 'SOS button', voice_code: 'Voice code' }

export default function AlertHistory() {
  const { alerts, clearHistory } = useApp()
  const [filter, setFilter] = useState('all')
  const [expandedId, setExpandedId] = useState(null)
  const [confirmClear, setConfirmClear] = useState(false)

  const counts = useMemo(() => {
    const c = { all: alerts.length }
    alerts.forEach((a) => {
      c[a.status] = (c[a.status] || 0) + 1
    })
    return c
  }, [alerts])

  // Newest first.
  const sorted = useMemo(() => [...alerts].sort((a, b) => b.startedAt.localeCompare(a.startedAt)), [alerts])
  const visible = filter === 'all' ? sorted : sorted.filter((a) => a.status === filter)
  const openCount = alerts.length - alerts.filter((a) => !['active', 'acknowledged'].includes(a.status)).length
  const closedCount = alerts.length - openCount

  function exportJson() {
    const blob = new Blob([JSON.stringify(alerts, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'fendflex-demo-alert-history.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <PageHeader
        title="Alert History"
        subtitle="Demo alerts saved in this browser, newest first. Open an alert to see its timeline, location trail and simulated SMS log."
        actions={
          <>
            <Button variant="secondary" onClick={exportJson} disabled={alerts.length === 0}>
              <Icon name="download" className="h-4 w-4" /> Export JSON
            </Button>
            <Button variant="danger" onClick={() => setConfirmClear(true)} disabled={closedCount === 0}>
              <Icon name="trash" className="h-4 w-4" /> Clear history
            </Button>
          </>
        }
      />

      <div className="mb-5 flex flex-wrap gap-2" role="tablist" aria-label="Filter alerts by status">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            role="tab"
            aria-selected={filter === f.value}
            onClick={() => setFilter(f.value)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              filter === f.value
                ? 'border-neon/50 bg-neon/10 text-neon'
                : 'border-ink-500 text-silver-400 hover:text-silver-100'
            }`}
          >
            {f.label} <span className="ml-1 text-silver-500">{counts[f.value] || 0}</span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="No alerts match this filter"
          message="Alerts you trigger on the SOS page will appear here."
        />
      ) : (
        <ul className="space-y-3" aria-label="Saved alerts, newest first">
          <li aria-hidden="true" className="hidden px-5 text-[11px] font-medium uppercase tracking-wider text-silver-500 md:grid md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)_minmax(0,1.4fr)_8.5rem_1rem] md:gap-4">
            <span>Alert ID</span>
            <span>Date and time</span>
            <span>Location</span>
            <span>Status</span>
            <span />
          </li>
          {visible.map((a) => {
            const open = expandedId === a.id
            const loc = describeLocation(a.locations[0])
            return (
              <li key={a.id} data-alert-id={a.id}>
                <Card className="p-0">
                  <button
                    type="button"
                    onClick={() => setExpandedId(open ? null : a.id)}
                    aria-expanded={open}
                    aria-label={`Alert ${displayAlertId(a)}, ${open ? 'hide' : 'show'} details`}
                    className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 p-5 text-left md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)_minmax(0,1.4fr)_8.5rem_1rem]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-mono text-sm text-neon">{displayAlertId(a)}</p>
                      <p className="truncate text-xs text-silver-500">
                        {a.deviceName} | {SOURCE[a.triggerSource] || a.triggerSource}
                      </p>
                    </div>
                    <div className="order-3 col-span-2 min-w-0 md:order-none md:col-span-1">
                      <p className="text-sm text-silver-100">{formatDate(a.startedAt)}</p>
                      <p className="font-mono text-xs text-silver-400">{formatTime(a.startedAt)}</p>
                    </div>
                    <div className="order-4 col-span-2 min-w-0 md:order-none md:col-span-1">
                      <p className="truncate font-mono text-sm text-silver-300">{loc.coords}</p>
                      <p className={`truncate text-xs ${loc.simulated ? 'text-warn' : 'text-silver-500'}`}>{loc.short || loc.source}</p>
                    </div>
                    <div className="order-2 flex items-center gap-3 md:order-none">
                      <StatusBadge status={a.status} />
                    </div>
                    <Icon
                      name="arrowDown"
                      className={`order-5 hidden h-4 w-4 text-silver-500 transition-transform md:order-none md:block ${open ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {open && (
                    <div className="border-t border-ink-600/70 p-5">
                      <AlertDetail alert={a} />
                    </div>
                  )}
                </Card>
              </li>
            )
          })}
        </ul>
      )}

      <Modal open={confirmClear} onClose={() => setConfirmClear(false)} title="Clear alert history?">
        <p className="text-sm text-silver-300">
          This permanently removes {closedCount} saved alert{closedCount === 1 ? '' : 's'} from this browser&apos;s localStorage.
          {openCount > 0 && ' The alert that is still open is kept until you cancel or resolve it.'}
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirmClear(false)}>
            Keep
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              clearHistory()
              setConfirmClear(false)
            }}
          >
            Clear
          </Button>
        </div>
      </Modal>
    </div>
  )
}
