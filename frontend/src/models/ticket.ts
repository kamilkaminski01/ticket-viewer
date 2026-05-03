export type TicketStatus = 'open' | 'in_progress' | 'resolved'

export interface ITicket {
  id: number
  title: string
  description: string
  status: TicketStatus
  createdAt: string
}

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  open: 'Open',
  in_progress: 'In progress',
  resolved: 'Resolved'
}

export const TICKET_STATUS_OPTIONS: { value: TicketStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'resolved', label: 'Resolved' }
]
