import { useState } from 'react'
import StatusFilter from 'components/molecules/StatusFilter'
import type { StatusFilterValue } from 'components/molecules/StatusFilter/interface'
import TicketRow from 'components/molecules/TicketRow'
import Spinner from 'components/atoms/Spinner'
import ErrorMessage from 'components/atoms/ErrorMessage'
import useTickets from 'hooks/useTickets'
import './style.scss'

const TicketsPage = () => {
  const [status, setStatus] = useState<StatusFilterValue>('all')
  const { tickets, isLoading, errorMessage, refetch } = useTickets(status)

  return (
    <div className="tickets-page">
      <div className="tickets-page__header">
        <div>
          <h1 className="tickets-page__title">Tickets</h1>
          <p className="tickets-page__subtitle">
            Browse open issues and generate AI-powered summaries.
          </p>
        </div>
        <StatusFilter value={status} onChange={setStatus} />
      </div>

      {isLoading && (
        <div className="tickets-page__state">
          <Spinner />
          <span>Loading tickets...</span>
        </div>
      )}

      {!isLoading && errorMessage && (
        <div className="tickets-page__state">
          <ErrorMessage message={errorMessage} />
          <button type="button" className="tickets-page__retry" onClick={refetch}>
            Try again
          </button>
        </div>
      )}

      {!isLoading && !errorMessage && tickets.length === 0 && (
        <div className="tickets-page__state tickets-page__state--empty">
          No tickets match the selected filter.
        </div>
      )}

      {!isLoading && !errorMessage && tickets.length > 0 && (
        <ul className="tickets-page__list">
          {tickets.map((ticket) => (
            <li key={ticket.id}>
              <TicketRow ticket={ticket} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default TicketsPage
