import { useCallback, useEffect, useState } from 'react'
import axiosDefault from 'setup/axios/defaultInstance'
import { ENDPOINTS } from 'utils/consts'
import { getErrorMessage } from 'utils/getErrorMessage'
import type { ITicket } from 'models/ticket'

const useTicket = (id: string | undefined) => {
  const [ticket, setTicket] = useState<ITicket | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const getTicket = useCallback(async () => {
    if (!id) {
      setErrorMessage('Missing ticket id.')
      return
    }

    setIsLoading(true)
    setErrorMessage(null)

    try {
      const path = ENDPOINTS.ticket.replace(':id', id)

      const response = await axiosDefault.get<ITicket>(path)

      setTicket(response.data)
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Failed to load ticket.'))
    } finally {
      setIsLoading(false)
    }
  }, [id])

  useEffect(() => {
    getTicket()
  }, [getTicket])

  return { ticket, isLoading, errorMessage, refetch: getTicket }
}

export default useTicket
