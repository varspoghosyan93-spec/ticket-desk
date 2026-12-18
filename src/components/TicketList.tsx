import type { TicketPatch } from '../api'
import type { Ticket } from '../types'
import { TicketRow } from './TicketRow'

interface Props {
  tickets: Ticket[]
  selectedIds: Set<string>
  onUpdate: (id: string, patch: TicketPatch) => void
  onToggle: (id: string, selected: boolean) => void
}

export function TicketList({ tickets, selectedIds, onUpdate, onToggle }: Props) {

  return (
    <table className="tickets">
      <thead>
        <tr>
          <th className="col-check" />
          <th className="col-id">Id</th>
          <th>Subject</th>
          <th>Customer</th>
          <th>Assignee</th>
          <th>Status</th>
          <th className="col-age">Created</th>
        </tr>
      </thead>
      <tbody>
        {tickets.map((ticket) => (
          <TicketRow
            key={ticket.id}
            ticket={ticket}
            selected={selectedIds.has(ticket.id)}
            onUpdate={onUpdate}
            onToggle={onToggle}
          />
        ))}
      </tbody>
    </table>
  )
}
