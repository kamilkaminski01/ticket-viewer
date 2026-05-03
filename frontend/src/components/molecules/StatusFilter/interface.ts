import type { TicketStatus } from 'models/ticket'

export type StatusFilterValue = TicketStatus | 'all'

export interface StatusFilterProps {
  value: StatusFilterValue
  onChange: (value: StatusFilterValue) => void
}
