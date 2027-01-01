# Hippocampus archivist

Memory has two parts (agent-brain ADR 0004):

- **Hippocampus is the index**: facts, observations, entities, and pointers to where fuller
  knowledge lives. Recall returns the pointers.
- **The Hippocampus notebook in Archive is its extension**: the organised, long-form knowledge,
  one page per person, project, place or tool, grouped by subject across all agents.

The archivist is the notebook's only writer. Each pass it:

1. updates pages whose entities changed since they were written;
2. writes pages for entities with enough evidence and no page;
3. points every bank's entity at its page (`set_entity_home`).

Agents never write the notebook. They recall a pointer and open the page.

It works across all of a tenant's banks through the bare `/memory/mcp` route (multi-bank mode),
where the curator tools (`get_index`, `get_entity`, `set_entity_home`) are listed.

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
