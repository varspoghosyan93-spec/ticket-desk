# Ticket Desk: take-home task (senior)

Ticket Desk is a small internal tool our support agents use to work through
customer tickets. The developer who wrote it has moved to another team. It
mostly works, agents complain about it, one feature was never finished, and a
teammate has a pull request waiting for review. It is yours now.

Plan for about **4 hours**. Please do not spend more. If you run out of time,
write down what you would have done next. That counts.

## Setup

You need Node 24 (24.15 or newer). Node 22.22 or newer also works.

```bash
npm install
npm run dev        # the app, on http://localhost:5173
npm test           # unit tests (Vitest + Testing Library are set up)
npm run typecheck
```

Before you change anything, run `git init` and commit the starter as it is.
Then commit as you go, in small steps. We read the history.

## Ground rules

- **AI tools are allowed.** Use whatever you would use at work. After you
  submit, we have a 45-minute call where you walk us through your code,
  defend your decisions and make a change live. You should be able to explain
  every line you send us.
- **Do not change anything in `src/api`.** It stands in for a remote service
  owned by another team. Its behaviour is described in
  [docs/API.md](docs/API.md).
- Do not add runtime dependencies unless you can argue for them in your notes.
  Dev dependencies are fine.

## Part A: what agents say

These came from support agents, in their words. They describe what agents
see, not what is wrong. Some of them may have more than one cause.

**DESK-101**

> Search is unreliable. Sometimes the results do not match what I typed.

**DESK-102**

> The list changes on its own while I am reading it.

**DESK-103**

> Tickets I closed come back as open.

**DESK-104**

> Selection is a mess. The wrong tickets are ticked and the number is wrong.

Agents only report what annoys them most. We expect you to find problems they
have not reported. Fix what you can and write down the rest.

## Part B: finish "Close selected"

Agents want to tick several tickets and close them with one click. Make the
**Close selected** button work. Agents should be able to keep working while it
runs.

The service has rules and limits (see the API docs), so some tickets in a
selection will not close. Decide what the agent sees when that happens and
what happens to their selection. There is no single right answer here. We will
ask you why you chose yours.

## Part C: tests

Cover the logic that was hardest to get right with tests. We expect at least
the handling of out-of-order responses and the limit on parallel writes to be
tested. Structure the code so that this is possible without rendering the
whole app.

## Part D: review a pull request

A teammate opened a pull request against the starter: see
[review/PR-142.md](review/PR-142.md) and
[review/PR-142.diff](review/PR-142.diff).

Write the review you would post, in `REVIEW.md`:

- Your decision: approve, approve with comments, or request changes.
- What has to change before it can merge, most important first.
- What is optional.

You do not need to fix or merge the pull request.

## Part E: NOTES.md

Add a `NOTES.md` at the root. One page is enough.

- For each report in Part A: how you reproduced it, the root cause, and why
  you fixed it the way you did.
- For Part B: what you decided, and what you considered and rejected.
- What you noticed and did not fix.
- **Design note.** The list is kept fresh by polling every 10 seconds over
  offset pages. Suppose you could change both this client and the API. What
  would you ask the API team for, how would the client change, and what would
  it cost? Half a page.
- Where AI helped, and where you changed or threw away what it gave you.

## What we look at

- The app holds up when used the way a real agent uses it: typing fast,
  clicking around, on a service that is slow and sometimes fails.
- Fixes go to the root cause, and the design of data loading and writes is
  coherent, not a set of patches.
- The code is easy to read, easy to change and testable.
- Your review would help the teammate and protect the codebase.
- Your notes show how you weigh options.

We do not look for pixel-perfect design or a coverage number.

## Submitting

Send a link to a git repository, or a zip that includes the `.git` folder and
leaves out `node_modules`, to the person who sent you this task.
