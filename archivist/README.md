# Hippocampus archivist

The curation tier of hippocampus (agent-brain ADR 0002). Agents remember with the `hippocampus`
skill; the archivist turns what they remember into **pages**, living documents the engine
builds and refreshes from a bank's observations, and projects them into Archive.

- **The archivist decides**: which questions deserve a standing page, names, folders, merges,
  retirements, directives.
- **The engine writes**: page content, refreshes after consolidation, provenance, and the exact
  Archive blocks and patch ops for each projection.
- **Archive edits are corrections**: an edit to a projected page is retained into the bank as
  evidence, and the page refreshes to include it.

It runs across all of a tenant's banks through the bare `/memory/mcp` route (multi-bank mode).

## Run it (pi on a Mac)

```sh
export HIPPOCAMPUS_ARCHIVE_SPACE=<Hippocampus space id>
archivist/bin/hippocampus-archivist login     # once: sign in to the multi-bank route
archivist/bin/hippocampus-archivist           # a pass now
archivist/bin/hippocampus-archivist install   # every 6 hours (launchd)
```

Each pass runs `pi --print` in `~/.hippocampus/archivist`. That directory's `.pi/mcp.json`
repoints the `hippocampus` server at the bare route for that run only. Logs are kept in
`~/.hippocampus/archivist/logs`.

Layout in Archive: one notebook per bank, the bank's folders as notebooks inside it, and pages as
docs.
