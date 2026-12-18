import { useState, useEffect } from 'react'
import { Toolbar } from './components/Toolbar'
import { TicketList } from './components/TicketList'
import { useTickets } from './hooks/useTickets'
import type { Filters } from './types'

export default function App() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<Filters['status']>('all')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [closing, setClosing] = useState(false)
  const [bulkResult, setBulkResult] = useState<{ text: string; ok: boolean } | null>(null)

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

  const { items, total, hasMore, loading, error, loadingMore, loadMore, update, closeMany } = useTickets({ query, status })

  const selectedCount = items.filter((t) => selectedIds.has(t.id)).length

  const closeSelected = async () => {
    const ids = items.filter((t) => selectedIds.has(t.id)).map((t) => t.id)
    setClosing(true)
    setBulkResult(null)
    const { closed, failed } = await closeMany(ids)
    const failedIds = new Set(failed.map((f) => f.id))

    // Untick what closed. What did not close stays ticked, so the agent can fix it and try again.
    setSelectedIds((current) => {
      const next = new Set(current)
      ids.forEach((id) => {
        if (!failedIds.has(id)) next.delete(id)
      })
      return next
    })

    setBulkResult(
      failed.length === 0
        ? { text: `Closed ${closed} tickets.`, ok: true }
        : {
            text: `Closed ${closed} of ${closed + failed.length}. Not closed: ${failed
              .map((f) => `${f.id} (${f.reason})`)
              .join(', ')}`,
            ok: false,
          },
    )
    setClosing(false)
  }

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
        closing={closing}
        selectedCount={selectedCount}
        onCloseSelected={closeSelected}
        onQueryChange={setQuery}
        onStatusChange={setStatus}
      />

      <main className={loading ? 'panel is-loading' : 'panel'}>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        {bulkResult && (
          <p className={bulkResult.ok ? 'notice' : 'error'} role="status">
            {bulkResult.text}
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
