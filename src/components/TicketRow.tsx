import { useState } from 'react'
import { AGENTS, type TicketPatch } from '../api'
import type { Status, Ticket } from '../types'
import { formatAge } from '../utils/time'

interface Props {
  ticket: Ticket
  onUpdate: (id: string, patch: TicketPatch) => void
  onSelectChange: (delta: number) => void
}

export function TicketRow({ ticket, onUpdate, onSelectChange }: Props) {
  const [checked, setChecked] = useState(false)

  const toggle = (next: boolean) => {
    setChecked(next)
    onSelectChange(next ? 1 : -1)
  }

  return (
    <tr className={checked ? 'is-selected' : undefined}>
      <td className="col-check">
        <input
          type="checkbox"
          aria-label={`Select ${ticket.id}`}
          checked={checked}
          onChange={(event) => toggle(event.target.checked)}
        />
      </td>
      <td className="col-id">{ticket.id}</td>
      <td>{ticket.subject}</td>
      <td className="muted">{ticket.customer}</td>
      <td>
        <select
          aria-label={`Assignee of ${ticket.id}`}
          value={ticket.assignee ?? ''}
          onChange={(event) => onUpdate(ticket.id, { assignee: event.target.value || null })}
        >
          <option value="">Unassigned</option>
          {AGENTS.map((agent) => (
            <option key={agent} value={agent}>
              {agent}
            </option>
          ))}
        </select>
      </td>
      <td>
        <select
          className="status"
          data-status={ticket.status}
          aria-label={`Status of ${ticket.id}`}
          value={ticket.status}
          onChange={(event) => onUpdate(ticket.id, { status: event.target.value as Status })}
        >
          <option value="open">Open</option>
          <option value="pending">Pending</option>
          <option value="closed">Closed</option>
        </select>
      </td>
      <td className="col-age muted">{formatAge(ticket.createdAt)}</td>
    </tr>
  )
}
