import type { TicketPatch } from '../api'
import type { Ticket } from '../types'
import { TicketRow } from './TicketRow'

interface Props {
  tickets: Ticket[]
  onUpdate: (id: string, patch: TicketPatch) => void
  onSelectChange: (delta: number) => void
}

export function TicketList({ tickets, onUpdate, onSelectChange }: Props) {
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
        {tickets.map((ticket, index) => (
          <TicketRow key={index} ticket={ticket} onUpdate={onUpdate} onSelectChange={onSelectChange} />
        ))}
      </tbody>
    </table>
  )
}
