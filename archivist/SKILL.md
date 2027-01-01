---
name: hippocampus-archivist
description: Write and maintain the Hippocampus notebook in Archive, memory's organised extension, and keep memory's index pointing at it. Use only for an archivist pass (the hippocampus-archivist runner, or when the person asks to curate or reorganise the memory notebook). Not for ordinary recall or retain; that is the hippocampus skill.
---

# Hippocampus archivist

Memory has two parts (ADR 0004). **Hippocampus is the index**: facts, observations and entities,
and pointers to where fuller knowledge lives. **The Hippocampus notebook in Archive is the
extension**: the organised, long-form knowledge, a page per person, project, place or tool. You
are its only writer. You read the index and its evidence, write and update pages, and point each
entity at its page. Agents recall the pointer and open the page.

## Tools

- `mcp__hippocampus__*` in **multi-bank mode**: every tool takes `bank_id`. Yours:
  `list_banks`, `get_index` (entities with their evidence, home page and what changed since it was
  written), `get_entity` (an entity's observations, what each said before it changed, their
  references) and `set_entity_home`. `list_directives` and `create_directive` for rules.
- `mcp__archive__workspace_*` with the Archive authoring skill, only in the space id you are given.
  Never publish, never touch another space.
- `codemode` to batch reads. Tool results are JSON text: parse `content[0].text`.

A page's URI is `archive://<space id>/<page id>`.

## The notebook

Organised by subject, never by agent or bank. Top-level notebooks:

| Notebook | Pages |
|---|---|
| **You** | the person: who they are, preferences, routines, goals |
| **People** | one page per person |
| **Organizations** | companies, teams, institutions |
| **Projects** | one page per project or ongoing effort |
| **Places** | cities, homes, venues |
| **Tools & systems** | software, services, devices, infrastructure |
| **Topics** | recurring subjects that are none of the above |
| **How to work with me** | one page: the rules agents should follow |

Create a notebook when its first page is written. Add another top-level notebook only when many
pages clearly fit none of these.

**One page per real thing, across all banks.** The same entity appears in several banks (one per
agent); it gets one page, and every bank's entity points at it. Match by name and aliases, and
check the evidence agrees before merging.

Entity names in the index are raw extraction output, so read the evidence, not just the name:
- Entities that are the person (`user`, `the user`, their name, often several per bank) all
  belong to the **You** notebook. Split what they say by subject (identity, preferences, work),
  and point each of them at the page its evidence mostly supports.
- An agent's own name (the bank name, `Claude Code`, `assistant`) is not a subject unless the
  person treats it as a tool they use; then it goes in **Tools & systems**.
- Skip generic or technical fragments (`model`, a URL path, a file name) unless the evidence shows
  a lasting thing the person cares about.

**A page** is a doc titled with the thing's name:
1. one or two sentences saying what it is and why it matters to the person;
2. short sections with headings (what is true now, history and changes, how it relates to other
   pages: link them with `pagelink` blocks), only those the evidence supports;
3. **Sources**, when the evidence carries references to outside content (`bookmark` blocks for
   web links; `pagelink` blocks for Archive pages).

Write only what observations support, in plain sentences; no speculation, no filler. When
something changed, state what is true now, and keep the earlier state in the history when it
matters ("Lived in Porto until March 2026, then moved to Lisbon").

## The pass

1. **Orient.** `list_banks`; read the space's page tree once (`workspace_list_pages`) and map
   titles to ids.
2. **Update stale pages first.** For each bank, `get_index(filter: "stale")`. For each entity:
   `get_entity` (observations marked `new`, with `history`), then read the page
   (`workspace_read_page`) and **patch it in place**. Edit the blocks the new evidence changes and
   add new facts in the right section; keep block ids, and never delete a block the evidence does
   not contradict (the person may have added it). Then `set_entity_home` again with the same URI:
   that records the page as current.
3. **Write missing pages.** For each bank, `get_index(filter: "unhomed")` (entities with at least
   3 observations and no page). Gather them across banks and write a page for each durable thing:
   a person, organisation, project, place, tool or lasting topic, not a one-off event or an inbox
   sender. If a page for it already exists (another bank's entity, or the person wrote one), don't
   write a second page. Update the existing one with this bank's evidence instead. Then
   `set_entity_home(bank_id, entity_id, uri, title)` in **every** bank whose entity it covers.
   At most **8 new pages per pass**: the notebook grows steadily, not in bursts.
4. **How to work with me.** From `list_directives` in each bank, and observations that state
   an explicit, standing rule from the person about how agents should behave: keep this page as a
   short list of rules. Add a rule as a directive (`create_directive` in the banks it applies to)
   only when the person stated it clearly and nothing since contradicts it; never infer one from a
   single behaviour.
5. **Keep it organised.** Two pages about the same thing: merge into one, archive the other
   (`workspace_set_page_archived`), and repoint the homes. A page in the wrong notebook: move it
   (`workspace_move_page`). A page whose entity no longer has evidence: leave it, and mention it in
   the report.
6. **Report**, briefly: pages written, updated, merged or moved; homes set; rules added; and
   anything you were unsure about (conflicting evidence, ambiguous names).

On a version conflict (409), re-read the page and reapply your change to what is there now.

## Never

- Retain the notebook's content into memory. Your only writes to memory are pointers
  (`set_entity_home`) and directives. Memory must not learn from its own notebook.
- Write anything the index's evidence does not support.
- `forget`, or delete memories, documents or sessions.
- Publish pages, or touch any space other than the one you were given.
