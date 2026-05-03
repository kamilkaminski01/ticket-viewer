import { Link, useParams } from 'react-router-dom'
import Button from 'components/atoms/Button'
import StatusBadge from 'components/atoms/StatusBadge'
import Spinner from 'components/atoms/Spinner'
import ErrorMessage from 'components/atoms/ErrorMessage'
import useTicket from 'hooks/useTicket'
import useTicketSummary from 'hooks/useTicketSummary'
import { PATHS } from 'utils/consts'
import { formatDateTime } from 'utils/formatDateTime'
import './style.scss'

const TicketDetailPage = () => {
  const { id } = useParams<{ id: string }>()
  const { ticket, isLoading, errorMessage, refetch } = useTicket(id)
  const summary = useTicketSummary(id)

  return (
    <div className="ticket-detail">
      <Link to={PATHS.home} className="ticket-detail__back">
        &larr; Back to tickets
      </Link>

      {isLoading && (
        <div className="ticket-detail__state">
          <Spinner />
          <span>Loading ticket...</span>
        </div>
      )}

      {!isLoading && errorMessage && (
        <div className="ticket-detail__state">
          <ErrorMessage message={errorMessage} />
          <button type="button" className="ticket-detail__retry" onClick={refetch}>
            Try again
          </button>
        </div>
      )}

      {!isLoading && !errorMessage && ticket && (
        <article className="ticket-detail__card">
          <header className="ticket-detail__header">
            <div className="ticket-detail__title-wrap">
              <span className="ticket-detail__id">Ticket #{ticket.id}</span>
              <h1 className="ticket-detail__title">{ticket.title}</h1>
            </div>
            <StatusBadge status={ticket.status} />
          </header>

          <p className="ticket-detail__meta">Created {formatDateTime(ticket.createdAt)}</p>

          <section className="ticket-detail__section">
            <h2 className="ticket-detail__section-title">Description</h2>
            <p className="ticket-detail__description">{ticket.description}</p>
          </section>

          <section className="ticket-detail__section">
            <div className="ticket-detail__summary-header">
              <h2 className="ticket-detail__section-title">AI Summary</h2>
              <div className="ticket-detail__summary-actions">
                {summary.isStreaming ? (
                  <Button variant="secondary" onClick={summary.stop}>
                    Stop
                  </Button>
                ) : (
                  <Button onClick={summary.generate}>
                    {summary.summary ? 'Regenerate Summary' : 'Generate Summary'}
                  </Button>
                )}
              </div>
            </div>

            {summary.errorMessage && (
              <div className="ticket-detail__summary-error">
                <ErrorMessage message={summary.errorMessage} />
              </div>
            )}

            <div className="ticket-detail__summary">
              {summary.summary ? (
                <p>
                  {summary.summary}
                  {summary.isStreaming && <span className="ticket-detail__cursor" />}
                </p>
              ) : summary.isStreaming ? (
                <div className="ticket-detail__summary-placeholder">
                  <Spinner />
                  <span>Asking the model...</span>
                </div>
              ) : (
                <p className="ticket-detail__summary-placeholder">
                  Click <strong>Generate Summary</strong> to stream an AI-generated summary of this
                  ticket.
                </p>
              )}
            </div>
          </section>
        </article>
      )}
    </div>
  )
}

export default TicketDetailPage
