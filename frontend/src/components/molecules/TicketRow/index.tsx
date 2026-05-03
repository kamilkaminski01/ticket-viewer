import { Link } from 'react-router-dom'
import StatusBadge from 'components/atoms/StatusBadge'
import { buildTicketDetailPath } from 'utils/consts'
import { formatDateTime } from 'utils/formatDateTime'
import type { TicketRowProps } from './interface'
import './style.scss'

const TicketRow = ({ ticket }: TicketRowProps) => {
  return (
    <Link to={buildTicketDetailPath(ticket.id)} className="ticket-row">
      <div className="ticket-row__main">
        <div className="ticket-row__header">
          <span className="ticket-row__id">#{ticket.id}</span>
          <h3 className="ticket-row__title">{ticket.title}</h3>
        </div>
        <p className="ticket-row__description">{ticket.description}</p>
      </div>
      <div className="ticket-row__meta">
        <StatusBadge status={ticket.status} />
        <span className="ticket-row__date">{formatDateTime(ticket.createdAt)}</span>
      </div>
    </Link>
  )
}

export default TicketRow
