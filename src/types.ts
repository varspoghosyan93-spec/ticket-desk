export type Status = 'open' | 'pending' | 'closed'

export interface Ticket {
  id: string
  subject: string
  customer: string
  status: Status
  /** Name of the agent who owns the ticket, or null when nobody does. */
  assignee: string | null
  /** Unix time in milliseconds. */
  createdAt: number
}

export interface Filters {
  query: string
  status: Status | 'all'
}
