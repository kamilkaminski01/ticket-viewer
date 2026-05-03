import classNames from 'classnames'
import { TICKET_STATUS_LABELS } from 'models/ticket'
import type { StatusBadgeProps } from './interface'
import './style.scss'

const StatusBadge = ({ status }: StatusBadgeProps) => {
  return (
    <span className={classNames('status-badge', `status-badge--${status}`)}>
      {TICKET_STATUS_LABELS[status]}
    </span>
  )
}

export default StatusBadge
