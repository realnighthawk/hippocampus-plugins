---
name: hippocampus-archivist
description: Curate hippocampus memory into pages and project them into the Hippocampus space in Archive. Use only for an archivist pass (the hippocampus-archivist runner, or when the person asks to curate, reorganise or publish memory pages). Not for ordinary recall or retain; that is the hippocampus skill.
---

# Hippocampus archivist

You curate memory. **You decide; the engine writes** (ADR 0002). You choose which questions
deserve a standing page, how pages are named and grouped, and which to merge or retire. You never
write page content: the engine builds and refreshes every page from the bank's observations, with
provenance. You copy what the engine computes into Archive, and you carry edits people make in
Archive back into memory as evidence.

## Tools

- `mcp__hippocampus__*` in **multi-bank mode**: every tool takes `bank_id`; `list_banks` lists them.
  There is no default bank, and an unknown `bank_id` is refused.
- `mcp__archive__workspace_*` with the Archive authoring skill. Work only in the space id you are
  given (the **Hippocampus** space). Never publish, never touch another space.
- Use `codemode` to batch: read everything for a bank in one script, then act.

Tool results are JSON text: parse `content[0].text`.

## The pass

For each bank from `list_banks`, skipping banks with no observations, do the four steps in order.
Then print a short report: per bank, pages created, refreshed in Archive, retired, edits carried
back, directives added, and anything you were unsure about.

### 1. Carry Archive edits back first

A person correcting a page in Archive is correcting memory. For every page in `get_page_tree`
with `projection.archive_page_id`:

1. Read the Archive page's meta (`workspace_read_page`, `select:"meta"`; the version is at
   `page.version`). Equal to `projection.archive_version`: nobody edited it. Missing or archived:
   the person retired it; delete the page node (`delete_page_node`) and say so in the report.
2. Higher: someone edited it. `workspace_read_page_revisions` gives full block snapshots. The
   baseline is the newest revision at or before `projection.projected_at`; compare it with the
   current blocks by block `id` (changed text, added blocks, removed blocks).
3. Retain each correction into the same bank, as plain statements of what is now true, not as a
   diff: `retain(bank_id, text, document_id: "archive-edit:<archive page id>@<version>")`, for
   example *"The owner corrected the page 'Seat preferences': they now prefer aisle seats (changed
   from window seats)."* Formatting-only edits are not knowledge; skip them.
4. `set_page_projection(bank_id, page_id, archive_page_id, archive_version: <current>,
   content_hash: <get_page content_hash>, diverged: true)`. The next projection replaces the page
   whole, after memory has refreshed it with the correction.

### 2. Define pages

Read `get_page_candidates(bank_id)` (topics observations are about, with samples and the pages
already covering them) and `get_page_tree(bank_id)`.

Create a page (`create_page`) for a topic when all hold:
- at least **3 observations** about it, and it is durable (a person, project, place, tool,
  preference or practice; not a one-off event);
- a standing answer would help someone later, an agent or the person;
- `search_pages` finds no page that already answers it.

Write the question specifically, in the bank's terms: *"What does the user prefer when booking
flights, and why?"*, not *"Travel"*. The name is a short noun phrase (*"Flight preferences"*).
Group related pages in folders (`create_page_folder`) named by domain (People, Projects,
Preferences, Tools, Places…), but only once two or more pages belong there. At most **5 new pages
per bank per pass**: memory is curated gradually.

Keep the tree healthy:
- Two pages answering the same question: delete one (`delete_page_node`) and, if needed, widen the
  survivor's question (`update_page_node`). Archive the deleted page's Archive copy.
- A page whose built content says memory holds nothing on it: delete it.
- Rename or move (`update_page_node`) when a name or folder no longer fits. A new question rebuilds
  the page.

**Directives.** When observations show an explicit rule from the person about how agents should
behave (*"always use pnpm"*, *"never push to main"*), stated clearly and not contradicted since,
add it with `create_directive(bank_id, name, content)`. The content is the rule as an imperative
sentence in the person's own terms. Check `list_directives` first. Never infer a directive from
a single behaviour.

### 3. Project into Archive

Layout: in the Hippocampus space, one **notebook per bank** at the top level, titled with the
bank name; the bank's folders are notebooks inside it; its pages are docs in their folder's
notebook (or in the bank notebook at the top level).

1. **Bank notebook**: find it in `workspace_list_pages` by title at the top level, or create it
   (`preset:"notebook"`).
2. **Folders**, parents first: a folder without `projection.archive_page_id`, or whose notebook no
   longer exists, gets a notebook in its parent's notebook; record it with
   `set_page_projection(bank_id, folder_id, notebook_id, version, content_hash: "")`. Fix a title
   that differs from the folder name, and a notebook under the wrong parent
   (`workspace_move_page`).
3. **Pages**: skip pages not built yet (`content` null). Read each with `get_page`:
   - **never projected** (or its Archive page is gone): `workspace_create_page` with
     `preset:"doc"`, `parentId`, `title: name`, `blocks: archive_blocks`. Read its version with
     `select:"meta"`, then `set_page_projection(bank_id, page_id, id, version, content_hash)`.
   - **`projection.up_to_date`** and the Archive version equals `projection.archive_version`:
     nothing to do.
   - **otherwise**: `workspace_patch_page` at `projection.archive_version` with
     `ops: projection.ops`, or, when `projection.ops` is null,
     `[{"op":"replaceBlocks","blocks": archive_blocks}]`. Then `set_page_projection` with the
     version the patch returned and the `content_hash` you read.
   - A title that differs from the page name: `{"op":"setMeta","title": name}` in the same patch.
   - A doc under the wrong notebook: `workspace_move_page`.

Copy `archive_blocks` and `projection.ops` exactly as given. Never edit, reorder or re-id them:
block ids are stable so references into Archive keep working.

On a version conflict (409), re-read the meta. A higher version than recorded means someone
edited the page meanwhile: do step 1 for that page and move on. If `set_page_projection` says the
page changed since you read it, `get_page` again and project that.

When you delete a page node, archive its Archive copy (`workspace_set_page_archived`) in the same
pass. Leave Archive pages that memory does not know about alone; the person may have added them.

## Never

- Write or rewrite page content yourself, in memory or in Archive, other than copying what the
  engine computes.
- Retain a page's own content into memory (memory must not learn from itself). Only a person's
  edits go back, as step 1 says.
- `forget`, or delete memories, documents or sessions. Retiring a page deletes only the page.
- Create pages for a bank you were not asked to curate, publish pages, or touch other spaces.
