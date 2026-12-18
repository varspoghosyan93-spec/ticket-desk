import { useState, useEffect } from 'react'
import { Toolbar } from './components/Toolbar'
import { TicketList } from './components/TicketList'
import { useTickets } from './hooks/useTickets'
import type { Filters } from './types'

export default function App() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<Filters['status']>('all')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const toggle = (id: string, selected: boolean) => {
    setSelectedIds((current) => {
      const next = new Set(current)
      if (selected) next.add(id)
      else next.delete(id)
      return next
    })
  }

  useEffect(() => {
    setSelectedIds(new Set())
  }, [query, status])

  const { items, total, hasMore, loading, error, loadingMore, loadMore, update } = useTickets({ query, status })

  const selectedCount = items.filter((t) => selectedIds.has(t.id)).length

  return (
    <div className="page">
      <header className="masthead">
        <h1>Ticket Desk</h1>
        <p className="masthead-count">
          {total} {total === 1 ? 'ticket' : 'tickets'}
        </p>
      </header>

      <Toolbar
        query={query}
        status={status}
        selectedCount={selectedCount}
        onQueryChange={setQuery}
        onStatusChange={setStatus}
      />

      <main className={loading ? 'panel is-loading' : 'panel'}>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        <TicketList tickets={items} selectedIds={selectedIds} onUpdate={update} onToggle={toggle} />

        {items.length === 0 && !loading && <p className="empty">No tickets match these filters.</p>}

        {hasMore && (
          <button type="button" className="load-more" onClick={loadMore} disabled={loadingMore}>
            {loadingMore ? 'Loading…' : 'Load more'}
          </button>
        )}
      </main>

      <footer className="footnote">The list refreshes by itself every 10 seconds.</footer>
    </div>
  )
}
