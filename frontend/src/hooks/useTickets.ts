import { useCallback, useEffect, useState } from 'react'
import axiosDefault from 'setup/axios/defaultInstance'
import { ENDPOINTS } from 'utils/consts'
import { getErrorMessage } from 'utils/getErrorMessage'
import type { ITicket, TicketStatus } from 'models/ticket'

const useTickets = (status: TicketStatus | 'all' = 'all') => {
  const [tickets, setTickets] = useState<ITicket[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const getTickets = useCallback(async () => {
    setIsLoading(true)
    setErrorMessage(null)
    try {
      const params = status !== 'all' ? { status } : undefined
      const response = await axiosDefault.get<ITicket[]>(ENDPOINTS.tickets, { params })
      setTickets(response.data)
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Failed to load tickets.'))
    } finally {
      setIsLoading(false)
    }
  }, [status])

  useEffect(() => {
    getTickets()
  }, [getTickets])

  return { tickets, isLoading, errorMessage, refetch: getTickets }
}

export default useTickets
