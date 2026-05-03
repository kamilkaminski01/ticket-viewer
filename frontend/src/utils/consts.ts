const url = window.location

export const API_URL =
  url.port !== '' && url.hostname === 'localhost'
    ? `${url.protocol}//${url.hostname}:4000/api/`
    : `${url.origin}/api/`

export const PATHS = {
  home: '/',
  ticketDetail: '/tickets/:id'
}

export const ENDPOINTS = {
  tickets: 'tickets',
  ticket: 'tickets/:id',
  ticketSummary: 'tickets/:id/summary'
}

export const buildTicketDetailPath = (id: number | string) => `/tickets/${id}`
