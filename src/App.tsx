import { useState } from 'react'
import { Toolbar } from './components/Toolbar'
import { TicketList } from './components/TicketList'
import { useTickets } from './hooks/useTickets'
import type { Filters } from './types'

export default function App() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<Filters['status']>('all')
  const [selectedCount, setSelectedCount] = useState(0)

  const { items, total, hasMore, loading, error, loadMore, update } = useTickets({ query, status })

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
        <TicketList
          tickets={items}
          onUpdate={update}
          onSelectChange={(delta) => setSelectedCount(selectedCount + delta)}
        />

        {items.length === 0 && !loading && <p className="empty">No tickets match these filters.</p>}

        {hasMore && (
          <button type="button" className="load-more" onClick={loadMore}>
            Load more
          </button>
        )}
      </main>

      <footer className="footnote">The list refreshes by itself every 10 seconds.</footer>
    </div>
  )
}
