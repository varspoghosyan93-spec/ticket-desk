# Notes

## Part A

- **DESK-101 (search):** typed fast, broad "a" answered after "abc" and
  replaced it. Fix: abort the old request in the effect cleanup.
- **DESK-102 (list changes):** searched and waited 10 s, the full list came
  back. The interval had `[]` deps and kept the first filters. Fix: restart it
  when filters or page change, abort the running refresh.
- **DESK-103 (closed reopens):** about 1 in 5 closes failed (503/409) but stayed
  "Closed" on screen, and refresh could overwrite a change in flight. Fix: roll
  back and show the error, keep pending changes on top of refreshed data.
- **DESK-104 (selection):** ticks moved when new tickets arrived. Cause:
  `key={index}` and state inside rows. Fix: `key={ticket.id}`, a `Set` of ids
  in `App`, count derived from it.

**Also fixed:** duplicate rows from Load more (offsets shift), double click and
stale page on Load more, `total` not updated, assign then close racing into a
409, unclear 409 message.

## Part B

One shared write queue of 4 for all writes, so no 429. 503 retried twice.
Agents keep working while it runs. Closed tickets are unticked, failed ones
stay ticked with the reason so they can be fixed and retried. Rejected:
stopping at the first failure, and locking the list while closing.

## Not fixed

New tickets still push rows down. Refresh reloads every loaded page. A closed
ticket stays under the "Open" filter until the next refresh.

## Design note

Offset paging plus polling causes most of these bugs. I would ask for cursor
paging, a "changed since" endpoint or push (SSE), an assignee filter, a counts
endpoint and bulk update. The client would merge changes by id and show
"3 new tickets" instead of moving rows. Cost: API work, a migration period and
more merge logic in the client, for less traffic and a stable list.

## AI

I used Claude to explain the task and draft code, tests and notes. I
reproduced every bug myself, tested each change.