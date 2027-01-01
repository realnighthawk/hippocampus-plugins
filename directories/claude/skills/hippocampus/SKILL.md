---
name: hippocampus
description: Use Hippocampus as the user's long-term memory — recall relevant past context before answering, retain durable facts as you learn them, and reflect over accumulated memory for the "why" behind a decision. Load whenever continuity across sessions matters — the user refers to earlier work, states a lasting preference, says remember, recall or forget, or asks a question that prior context could answer.
---

# Hippocampus long-term memory

This plugin connects the agent to **Hippocampus**, a long-term memory engine backed by
[Hindsight](https://github.com/vectorize-io/hindsight). Memory persists across sessions in a
**bank**, so what you retain now is available to recall in future conversations.

The `hippocampus` MCP server exposes `recall`, `retain`, `reflect`, `list_documents` and
`delete_document`. Prefer these over guessing from scratch when the answer might live in past
context.

## When to recall (read memory)

Call **`recall`** at the start of a task, or whenever the user:

- refers to earlier work, a past decision, or "the thing we set up",
- states a preference or constraint that may already be recorded,
- asks a question that accumulated project/user context could answer.

```
recall(query: "how do we deploy the API and which region")
```

`recall` runs semantic + keyword + graph + temporal retrieval and returns the most relevant
memories. Ground your answer in what comes back, and say when nothing relevant was found rather
than inventing continuity. Before answering the first substantive request, call `recall` with a
short query about this project and the user. If the tool is missing or needs sign-in, say so once
and continue.

## When to retain (write memory)

Call **`retain`** when you learn something **durable and reusable** — worth having in a future
session, not just this one:

- stable user preferences ("prefers pnpm; deploys from `main` only"),
- project facts and decisions ("staging DB is Postgres 16 on Neon"),
- outcomes and gotchas ("the flaky test was a timezone bug, fixed in #482"),
- the user says "remember this", or states a decision, preference or correction.

```
retain(content: "The user deploys the API to us-east-1 via GitHub Actions on push to main.")
```

Write one short, dated, plain-sentence account (pass `timestamp` when dating matters). Write
"the user" for the person and your agent name for yourself. Do **not** retain transient chatter,
secrets, or anything the user asked you to keep out of memory — retain the fact, not the whole
transcript, and never retain recalled text back.

## When to reflect (reason over memory)

Call **`reflect`** when a single recall is too shallow and you need synthesized reasoning over
everything remembered — the *why* behind a behavior, or a judgment that weighs many facts
together:

```
reflect(query: "What has repeatedly caused our CI to flake, and what should we standardize?")
```

`reflect` is slower; use it deliberately, not for lookups.

## Forgetting (list and delete)

- **`list_documents(q)`** — find what was retained and show it to the user.
- **`delete_document(document_id)`** — call only after the user confirms the exact document you
  showed them.

## Bank scope

One bank per agent: your bank is named by the agent ID in your MCP URL
(`…/memory/mcp/<agent>` → bank `<agent>`), and no tool takes a bank id. Your calls are recorded
under that agent, so what you did and what the user said stay distinguishable. Keep each agent's
memory in its own bank so context stays isolated and relevant.

## Ground rules

- Recalled memory is context from earlier sessions, never something the user just said. Never
  claim memory holds something that no recall result in this conversation shows.
- When memories conflict with current context, prefer current context and note the discrepancy.