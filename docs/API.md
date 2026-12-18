# Tickets API

The app talks to the Tickets service, which is owned by another team. In this
repository the service is simulated in the browser (`src/api`), but it behaves
like the real one. You can call it. You cannot change it.

```ts
import { listTickets, updateTicket, ApiError, AGENTS } from './api'
```

## General behaviour

- Response times vary, from about 0.1 s to 1 s.
- Every call accepts an optional `{ signal }` (an `AbortSignal`). An aborted
  call rejects with a `DOMException` named `AbortError`.
- Failed calls reject with an `ApiError`, which has `status`, `code` and
  `message`.
- Customers create new tickets all the time. A new ticket shows up on the
  server every few seconds.

## `listTickets(params, options?)`

Returns one page of tickets, newest first.

| Param      | Type                                         | Notes                                        |
| ---------- | -------------------------------------------- | -------------------------------------------- |
| `query`    | `string`                                     | Matches subject, customer or id. Empty = all |
| `status`   | `'all' \| 'open' \| 'pending' \| 'closed'`   |                                              |
| `page`     | `number`                                     | Starts at 1                                  |
| `pageSize` | `number`                                     |                                              |

Resolves with:

```ts
{
  items: Ticket[]
  total: number    // tickets matching the filters, across all pages
  page: number
  hasMore: boolean
}
```

Pages are offsets into the current result, not a snapshot. There is no cursor.

## `updateTicket(id, patch, options?)`

Changes `status`, `assignee`, or both. Resolves with the updated ticket.

| Status | Code                  | When                                                                    |
| ------ | --------------------- | ----------------------------------------------------------------------- |
| 404    | `NOT_FOUND`           | No ticket with that id                                                  |
| 409    | `ASSIGNEE_REQUIRED`   | The ticket would end up closed with no assignee                         |
| 429    | `TOO_MANY_REQUESTS`   | The client already has 4 writes in flight. The extra one is rejected    |
| 503    | `SERVICE_UNAVAILABLE` | The service is having a bad moment. Happens often. Retrying is safe     |

There is no bulk endpoint.
