// ---------------------------------------------------------------------------
// Fake backend.
//
// Treat everything in src/api as a remote service owned by another team:
// you can call it, you cannot change it. Its behaviour is described in
// docs/API.md.
// ---------------------------------------------------------------------------
import type { Filters, Status, Ticket } from '../types'
import { AGENTS, makeTicket, seedTickets } from './seed'

export { AGENTS }

export class ApiError extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

export interface ListParams extends Filters {
  /** 1-based. */
  page: number
  pageSize: number
}

export interface ListResult {
  items: Ticket[]
  /** Number of tickets matching the filters, across all pages. */
  total: number
  page: number
  hasMore: boolean
}

export interface RequestOptions {
  signal?: AbortSignal
}

export type TicketPatch = Partial<Pick<Ticket, 'status' | 'assignee'>>

const MAX_WRITES_IN_FLIGHT = 4
const WRITE_FAILURE_RATE = 0.2
const NEW_TICKET_EVERY_MS = 12_000

interface ServerState {
  tickets: Ticket[]
  writesInFlight: number
  arrivals: ReturnType<typeof setInterval> | null
}

// Kept on globalThis so hot reloads during development do not reset the data
// or start a second arrival timer.
const globalKey = '__ticketDeskServer__'
const globalStore = globalThis as unknown as Record<string, ServerState | undefined>
const state: ServerState = (globalStore[globalKey] ??= {
  tickets: seedTickets(),
  writesInFlight: 0,
  arrivals: null,
})

if (state.arrivals === null) {
  state.arrivals = setInterval(() => {
    state.tickets.unshift(makeTicket(Date.now(), true))
  }, NEW_TICKET_EVERY_MS)
}

function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('The request was aborted.', 'AbortError'))
      return
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    function onAbort() {
      clearTimeout(timer)
      reject(new DOMException('The request was aborted.', 'AbortError'))
    }
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

function matches(ticket: Ticket, query: string, status: Status | 'all') {
  if (status !== 'all' && ticket.status !== status) return false
  if (!query) return true
  const q = query.trim().toLowerCase()
  return (
    ticket.subject.toLowerCase().includes(q) ||
    ticket.customer.toLowerCase().includes(q) ||
    ticket.id.toLowerCase().includes(q)
  )
}

export async function listTickets(params: ListParams, options: RequestOptions = {}): Promise<ListResult> {
  const { query, status, page, pageSize } = params

  // The database scans more rows for broad queries, so they take longer.
  const roughMatches = state.tickets.filter((t) => matches(t, query, status)).length
  const latency = 120 + Math.min(roughMatches, 70) * 8 + Math.random() * 120
  await wait(latency, options.signal)

  const all = state.tickets.filter((t) => matches(t, query, status))
  const start = (page - 1) * pageSize
  const items = all.slice(start, start + pageSize).map((t) => ({ ...t }))
  return { items, total: all.length, page, hasMore: start + pageSize < all.length }
}

export async function updateTicket(id: string, patch: TicketPatch, options: RequestOptions = {}): Promise<Ticket> {
  if (state.writesInFlight >= MAX_WRITES_IN_FLIGHT) {
    await wait(40, options.signal)
    throw new ApiError(429, 'TOO_MANY_REQUESTS', 'Too many writes in flight. Wait for one to finish.')
  }

  state.writesInFlight += 1
  try {
    await wait(250 + Math.random() * 350, options.signal)

    if (Math.random() < WRITE_FAILURE_RATE) {
      throw new ApiError(503, 'SERVICE_UNAVAILABLE', 'The service is temporarily unavailable.')
    }

    const ticket = state.tickets.find((t) => t.id === id)
    if (!ticket) {
      throw new ApiError(404, 'NOT_FOUND', `Ticket ${id} does not exist.`)
    }

    const next = { ...ticket, ...patch }
    if (next.status === 'closed' && next.assignee === null) {
      throw new ApiError(409, 'ASSIGNEE_REQUIRED', 'A ticket must be assigned to someone before it can be closed.')
    }

    Object.assign(ticket, patch)
    return { ...ticket }
  } finally {
    state.writesInFlight -= 1
  }
}
