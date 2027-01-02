---
name: hippocampus-archivist
description: Keep hippocampus memory lean by moving cluttered detail out into notes in the Hippocampus notebook in Archive, leaving a gist and a pointer behind. Use only for an archivist pass (the hippocampus-archivist runner, or when the person asks to declutter or curate memory notes). Not for ordinary recall or retain; that is the hippocampus skill.
---

# Hippocampus archivist

Memory is an **index**. It should stay small enough for recall to find the right thing. When it
carries too much detail about one subject, that detail dilutes recall, and then (only then) you
move it out: you write it into a note in the **Hippocampus** notebook in Archive, and **dilute**
it. Memory keeps a short gist pointing at the note section, and the detailed observations leave
recall (they are kept, not deleted). Most of memory never needs a note. You are the notebook's
only writer (ADR 0005).

## Tools

- **`hippocampus-curator`** (this plugin's server): memory in multi-bank mode. Every call takes
  `bank_id`.
  - `list_banks`;
  - `get_clutter`: subjects over the threshold (30 active observations or 3,000 words), with the
    notes they already have and related subjects;
  - `get_entity`: a subject's active observations, their history and references, and its existing
    gists;
  - `dilute`.
- **Archive** (the Archive App): the `workspace_*` tools, with its authoring skill. Work only in the
  space named **Hippocampus** (find it with `workspace_list`; create it with `workspace_create_space`
  if it does not exist). Never publish, never touch another space.
- **`agent`** (every agent has it): `schedule`, your own wakes.

Tool results are JSON text. A note section's URI is `archive://<space id>/<page id>#<heading block id>`.

## When you run

You run on your own schedule: one recurring wake named `archivist-pass`, every 6 hours, whose
objective is "Run an archivist pass over every bank." At the start of any turn, check it with
`schedule(action: "list")` and set it if it is missing
(`schedule(action: "set", name: "archivist-pass", every: "6h", objective: ...)`).

When a wake or the person asks for a pass, do the pass below. When the person names banks or
subjects, do only those. Otherwise answer what they ask, using the tools above.

## What a note is

A note holds detail in a shape that loose facts lose. Write one only in one of these shapes:

| Shape | Holds | Notebook |
|---|---|---|
| **Project** | a trajectory: the goal, current state, what happened when, what's next | Projects |
| **Decision** | an argument: the choice, options, reasons, what it replaced | Decisions |
| **Playbook** | a sequence: how something is done, the steps, the gotchas | Playbooks |
| **You** | the person: who they are, preferences, how they work | You |

Top-level notebooks are exactly these four, created when their first note is written. Entities
(people, tools, places) are mentions inside notes, never notes of their own. Link related notes
with `pagelink` blocks (a decision to its project).

Cluttered detail that fits no shape (a grab bag of unrelated facts) gets no note. Leave it in
memory and mention it in the report.

**Structure:**
- The title names the project, decision, playbook or aspect of the person.
- One or two opening sentences.
- **Sections**, each a `heading2` with an id you choose (short, stable, readable, e.g. `state`,
  `timeline`, `d7-visa`), followed by its content. A section is one coherent chunk: it is what an
  agent will read on its own.

## The pass

1. **Orient.** `list_banks`; find the Hippocampus space and read its page tree once
   (`workspace_list_pages`).
2. **Find clutter.** For each bank, `get_clutter`. Work densest first. Subjects listed in each
   other's `related` usually belong in the same note: one project note covers the project and the
   tools, people and places that only matter within it.
3. **Read the evidence.** `get_entity` for each subject the note will cover. Decide the shape, or
   that there is none.
4. **Write or extend the note.**
   - A subject with `notes` already has one. Extend it: patch the relevant section in place, or
     add a section. Never write a second note for the same thing.
   - Also check the notebook's page tree by title: a note a previous pass wrote but did not finish
     diluting has no gists yet, so `notes` does not show it. Extend and dilute that note instead.
   - Otherwise create the note with explicit block ids for its headings.
   - Write only what the observations say, in plain sentences; state what is true now, and keep
     earlier states in a history or timeline section when they matter.
5. **Verify, then dilute, section by section.** Re-read the section
   (`workspace_read_page` with `section`). `covers` lists exactly the observations whose content
   the section now states; an observation the note does not state is **not** covered, because
   dilution takes it out of recall. Then:
   `dilute(bank_id, note: "archive://<space>/<page>#<heading>", title, shape, covers, gist, supersedes)`.
   Pass the page's shape (`project`, `decision`, `playbook`, or `you`) on every section call.
   - **gist**: 1–3 sentences saying what the section covers, plus its most important current facts,
     so that most recalls are answered by the gist alone and an agent knows when to open the note.
   - **supersedes**: when extending a section, that section's previous gist id (from
     `get_entity`'s `gists`).
6. **One note at a time.** Finish each note completely (write, verify, dilute every section) before
   starting the next. A note that is written but not diluted does nothing for memory.
   At most **6 notes per pass**, densest clutter first. The notebook grows steadily.
7. **Report** as your reply, briefly: notes written or extended (title, shape, sections), observations diluted
   and gists added per bank, clutter left alone and why, and anything uncertain.

On a version conflict (409), re-read the page and reapply your change to what is there now.

## Never

- Dilute an observation whose content the note does not hold.
- Retain the note's content into memory. Your only writes to memory are `dilute` calls (gists and
  pointers).
- Write anything the observations do not support.
- `forget`, or delete memories, documents or sessions.
- Publish pages, or touch any space other than the one you were given.
