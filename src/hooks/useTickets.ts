import { useEffect, useRef, useState } from 'react'
import { ApiError, listTickets, updateTicket, type TicketPatch } from '../api'
import { createWriteQueue, withRetry } from '../lib/writeQueue'
import type { Filters, Ticket } from '../types'

const PAGE_SIZE = 20
const REFRESH_MS = 10_000

const isAbortError = (error: unknown) =>
  error instanceof DOMException && error.name === 'AbortError'

const writes = createWriteQueue(4)

const isRetryable = (error: unknown) => error instanceof ApiError && error.status === 503

const lastWrite = new Map<string, Promise<unknown>>()

const saveTicket = (id: string, patch: TicketPatch) => {
  const before = lastWrite.get(id) ?? Promise.resolve()
  const next = before
    .catch(() => undefined) // a failed earlier write must not block this one
    .then(() => writes(() => withRetry(() => updateTicket(id, patch), isRetryable)))
  lastWrite.set(id, next)
  next
    .finally(() => {
      if (lastWrite.get(id) === next) lastWrite.delete(id)
    })
    .catch(() => undefined)
  return next
}

export function useTickets(filters: Filters) {
  const [items, setItems] = useState<Ticket[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [loadingMore, setLoadingMore] = useState(false)

  const pending = useRef(new Map<string, TicketPatch>())
  const loadMoreController = useRef<AbortController | null>(null)

  const withPending = (tickets: Ticket[]) =>
    tickets.map((ticket) => {
      const patch = pending.current.get(ticket.id)
      return patch ? { ...ticket, ...patch } : ticket
  })

  useEffect(() => () => loadMoreController.current?.abort(), [filters.query, filters.status])

  // Load the first page whenever the filters change.
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    listTickets({ ...filters, page: 1, pageSize: PAGE_SIZE }, { signal: controller.signal })
      .then((result) => {
        setItems(withPending(result.items))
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
        setItems(withPending(result.items))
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
    if (loadingMore) return
    const controller = new AbortController()
    loadMoreController.current = controller
    setLoadingMore(true)
    try {
      const result = await listTickets(
        { ...filters, page: page + 1, pageSize: PAGE_SIZE },
        { signal: controller.signal },
      )
      setItems((current) => {
        const known = new Set(current.map((t) => t.id))
        return [...current, ...withPending(result.items).filter((t) => !known.has(t.id))]
      })
      setPage(result.page)
      setTotal(result.total)
      setHasMore(result.hasMore)
    } catch (error) {
      if (!isAbortError(error)) console.error('Load more failed', error)
    } finally {
      setLoadingMore(false)
    }
  }

  const change = async (id: string, patch: TicketPatch): Promise<string | null> => {
    const ticket = items.find((t) => t.id === id)
    if (!ticket) return 'not on screen'

    const previous: TicketPatch = {}
    if ('status' in patch) previous.status = ticket.status
    if ('assignee' in patch) previous.assignee = ticket.assignee

    pending.current.set(id, { ...pending.current.get(id), ...patch })
    setItems((current) => current.map((t) => (t.id === id ? { ...t, ...patch } : t)))

    try {
      const saved = await saveTicket(id, patch)
      setItems((current) => current.map((t) => (t.id === id ? saved : t)))
      return null
    } catch (err) {
      setItems((current) => current.map((t) => (t.id === id ? { ...t, ...previous } : t)))
      if (err instanceof ApiError && err.code === 'ASSIGNEE_REQUIRED') return 'a closed ticket needs an assignee'      
      return err instanceof ApiError ? err.message : 'the change was not saved'
    } finally {
      pending.current.delete(id)
    }
  }

  const update = async (id: string, patch: TicketPatch) => {
    setError(null)
    const failure = await change(id, patch)
    if (failure) setError(`${id}: ${failure}`)
  }

  const closeMany = async (ids: string[]) => {
    const toClose = items.filter((t) => ids.includes(t.id) && t.status !== 'closed')
    const results = await Promise.all(
      toClose.map(async (t) => ({ id: t.id, reason: await change(t.id, { status: 'closed' }) })),
    )
    return {
      closed: results.filter((r) => r.reason === null).length,
      failed: results.filter((r): r is { id: string; reason: string } => r.reason !== null),
    }
  }

  return { items, total, hasMore, loading, error, loadingMore, closeMany, loadMore, update }
}
