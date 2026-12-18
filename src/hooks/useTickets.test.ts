import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ListParams, ListResult } from '../api'
import type { Filters, Ticket } from '../types'
import { useTickets } from './useTickets'

const calls: Array<{ params: ListParams; answer: (items: Ticket[]) => void }> = []

vi.mock('../api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api')>()),
  listTickets: (params: ListParams, options: { signal?: AbortSignal } = {}) =>
    new Promise<ListResult>((resolve, reject) => {
      options.signal?.addEventListener('abort', () =>
        reject(new DOMException('The request was aborted.', 'AbortError')),
      )
      calls.push({
        params,
        answer: (items) => resolve({ items, total: items.length, page: params.page, hasMore: false }),
      })
    }),
}))

const ticket = (id: string): Ticket => ({
  id,
  subject: `Subject ${id}`,
  customer: 'Customer',
  status: 'open',
  assignee: null,
  createdAt: 0,
})

const callFor = (query: string) => calls.find((call) => call.params.query === query)!

describe('useTickets', () => {
  beforeEach(() => {
    calls.length = 0
  })

  it('keeps the newest search when an older answer arrives last (DESK-101)', async () => {
    const { result, rerender } = renderHook((filters: Filters) => useTickets(filters), {
      initialProps: { query: 'a', status: 'all' },
    })
    rerender({ query: 'abc', status: 'all' })

    await act(async () => callFor('abc').answer([ticket('T-2')]))
    await act(async () => callFor('a').answer([ticket('T-1'), ticket('T-2')]))

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.items.map((t) => t.id)).toEqual(['T-2'])
  })
})