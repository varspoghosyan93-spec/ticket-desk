# Review: PR #142

**Request changes**

Hey Sam, nice work on your first feature here. Both things were asked for
and the diff is easy to read. I found a few problems, mostly because the list
is paged and the server is slow.

## Must fix

1. **The unassigned filter only looks at the loaded page.** So the total is
   wrong, a page can look empty while "Load more" is still there, and
   unassigned tickets on page 2+ don't show. This needs a server filter. We
   don't have one, so let's ask the Tickets team.
2. **3 s refresh.** The list already jumps every 10 s (DESK-102), this makes
   it worse and triples the requests. It also doesn't update the counts, the
   counts effect only runs on `[query]`. I'd keep 10 s.
3. **Counts can show an old search.** Same issue as DESK-101: three requests
   per keystroke, no abort, one after another. `Promise.all` plus an
   `AbortController` in the cleanup fixes both.
4. **The toggle is a `div`**, so you can't reach it with the keyboard.
   A `<button aria-pressed>` works.
5. **Tests** for the counts and the filter, please.

## Smaller things

- `any` in two places, real types would help.
- `JSON.parse` on `localStorage` can crash if the value is broken.
- "Open undefined" shows before the counts load.
- `visible` can just be computed in render, no state or effect needed.

## Optional

- A counts endpoint would turn three calls into one.

Happy to pair on any of this.