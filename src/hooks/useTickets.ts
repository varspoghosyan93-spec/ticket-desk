import { useEffect, useState } from 'react'
import { listTickets, updateTicket, type TicketPatch } from '../api'
import type { Filters, Ticket } from '../types'

const PAGE_SIZE = 20
const REFRESH_MS = 10_000

const isAbortError = (error: unknown) =>
  error instanceof DOMException && error.name === 'AbortError'

export function useTickets(filters: Filters) {
  const [items, setItems] = useState<Ticket[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(true)

  // Load the first page whenever the filters change.
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    listTickets({ ...filters, page: 1, pageSize: PAGE_SIZE }, { signal: controller.signal })
      .then((result) => {
        setItems(result.items)
        setTotal(result.total)
        setPage(1)
        setHasMore(result.hasMore)
        setLoading(false)
      })
      .catch((error) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        console.error('Load failed', error)
      })
    return () => controller.abort()
  }, [filters.query, filters.status])

  // Keep the list fresh while the page is open.
  useEffect(() => {
    const controller = new AbortController()
    const timer = setInterval(async () => {
      try {
        const result = await listTickets(
          { ...filters, page: 1, pageSize: PAGE_SIZE * page },
          { signal: controller.signal },
        )
        setItems(result.items)
        setTotal(result.total)
        setHasMore(result.hasMore)
      } catch (error) {
        if (isAbortError(error)) return
        console.error('Refresh failed', error)
      }
    }, REFRESH_MS)
    
    return () => {
      clearInterval(timer)
      controller.abort()
    }
  }, [filters.query, filters.status, page])

  const loadMore = async () => {
    const result = await listTickets({ ...filters, page: page + 1, pageSize: PAGE_SIZE })
    setItems([...items, ...result.items])
    setPage(page + 1)
    setHasMore(result.hasMore)
  }

  const update = (id: string, patch: TicketPatch) => {
    // Show the change straight away, the server will catch up.
    setItems(items.map((ticket) => (ticket.id === id ? { ...ticket, ...patch } : ticket)))
    updateTicket(id, patch).catch((error) => console.error('Update failed', error))
  }

  return { items, total, hasMore, loading, loadMore, update }
}
