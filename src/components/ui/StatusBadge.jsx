import Badge from './Badge'
import { ALERT_STATUS } from '../../data/constants'

export default function StatusBadge({ status }) {
  const meta = ALERT_STATUS[status] || { label: status, tone: 'silver' }
  return (
    <Badge tone={meta.tone}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {meta.label}
    </Badge>
  )
}
