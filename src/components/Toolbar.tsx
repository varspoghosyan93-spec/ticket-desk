import type { Filters } from '../types'

interface Props {
  query: string
  status: Filters['status']
  selectedCount: number
  closing: boolean
  onCloseSelected: () => void
  onQueryChange: (query: string) => void
  onStatusChange: (status: Filters['status']) => void
}

export function Toolbar({ query, status, selectedCount, closing, onQueryChange, onStatusChange, onCloseSelected }: Props) {
  return (
    <div className="toolbar">
      <input
        type="search"
        className="search"
        placeholder="Search subject, customer or id"
        aria-label="Search tickets"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
      />

      <select
        aria-label="Filter by status"
        value={status}
        onChange={(event) => onStatusChange(event.target.value as Filters['status'])}
      >
        <option value="all">All statuses</option>
        <option value="open">Open</option>
        <option value="pending">Pending</option>
        <option value="closed">Closed</option>
      </select>

      <div className="toolbar-spacer" />

      <span className="selected-count">{selectedCount} selected</span>

      <button
        type="button"
        disabled={selectedCount === 0 || closing}
        onClick={onCloseSelected}
      >
        {closing ? 'Closing…' : 'Close selected'}
      </button>
    </div>
  )
}
