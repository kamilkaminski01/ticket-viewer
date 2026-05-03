import { useCallback, useRef, useState } from 'react'
import axiosDefault from 'setup/axios/defaultInstance'
import { ENDPOINTS } from 'utils/consts'

const parseEventBlock = (block: string): { event: string; data: string } | null => {
  let event = 'message'
  const dataLines: string[] = []

  for (const line of block.split('\n')) {
    if (line.startsWith('event:')) {
      event = line.slice('event:'.length).trim()
    } else if (line.startsWith('data:')) {
      dataLines.push(line.slice('data:'.length).trim())
    }
  }

  if (dataLines.length === 0) return null
  return { event, data: dataLines.join('\n') }
}

const useTicketSummary = (ticketId: number | string | undefined) => {
  const [summary, setSummary] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const stop = useCallback(() => {
    abortRef.current?.abort()
    abortRef.current = null
    setIsStreaming(false)
  }, [])

  const generate = useCallback(async () => {
    if (ticketId === undefined) return

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setSummary('')
    setErrorMessage(null)
    setIsStreaming(true)

    try {
      const response = await axiosDefault.get<ReadableStream<Uint8Array>>(
        ENDPOINTS.ticketSummary.replace(':id', String(ticketId)),
        {
          adapter: 'fetch',
          responseType: 'stream',
          headers: { Accept: 'text/event-stream' },
          signal: controller.signal
        }
      )

      const reader = response.data.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { value, done } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })

        let separatorIndex: number
        while ((separatorIndex = buffer.indexOf('\n\n')) !== -1) {
          const block = buffer.slice(0, separatorIndex)
          buffer = buffer.slice(separatorIndex + 2)

          const parsed = parseEventBlock(block)
          if (!parsed) continue

          if (parsed.event === 'token') {
            const payload = JSON.parse(parsed.data) as { text?: string }
            if (payload.text) setSummary((prev) => prev + payload.text)
          } else if (parsed.event === 'error') {
            const payload = JSON.parse(parsed.data) as { message?: string }
            setErrorMessage(payload.message ?? 'Streaming error.')
          } else if (parsed.event === 'done') {
            return
          }
        }
      }
    } catch (error) {
      if (controller.signal.aborted) return
      setErrorMessage((error as Error).message || 'Failed to stream summary.')
    } finally {
      setIsStreaming(false)
      if (abortRef.current === controller) abortRef.current = null
    }
  }, [ticketId])

  return { summary, isStreaming, errorMessage, generate, stop }
}

export default useTicketSummary
