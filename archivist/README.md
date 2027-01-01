# Hippocampus archivist

Memory is an **index** (agent-brain ADR 0004, 0005). When it carries so much detail about one
subject that recall is diluted, the archivist moves that detail out:

1. it writes the detail into a note in the **Hippocampus** notebook in Archive, in a shape loose
   facts lose (a project, a decision, a playbook, or notes about you);
2. it **dilutes** it: memory keeps a short gist pointing at the note section, and the detailed
   observations leave recall (kept, not deleted).

Recall returns the gist with `references: [uri]`; an agent reads the note section by address only
when the gist is not enough. Most of memory never needs a note. The archivist is the notebook's
only writer.

It works across all of a tenant's banks through the bare `/memory/mcp` route (multi-bank mode),
where the curator tools (`get_clutter`, `get_entity`, `dilute`) are listed.

## The memory agent

On the Mission Control platform, the archivist is the **memory agent**: an ordinary agent with
three Apps (this plugin, `hippocampus`, and Archive from `workspace-plugins`), signed in to Archive
and to the multi-bank memory route at setup. It schedules its own passes every 6 hours with the
platform's `schedule` tool, and each pass is a conversation you can read; message it to run one now.

```
/plugin install archivist --marketplace realnighthawk/hippocampus-plugins
```

## Run it locally (pi on a Mac)

```sh
export HIPPOCAMPUS_ARCHIVE_SPACE=<Hippocampus space id>
bin/hippocampus-archivist login     # once: sign in to the multi-bank route
bin/hippocampus-archivist           # a pass now
bin/hippocampus-archivist install   # every 6 hours (launchd)
```

Each pass runs `pi --print` in `~/.hippocampus/archivist`. That directory's `.pi/mcp.json`
repoints the `hippocampus` server at the bare route for that run only. Logs are kept in
`~/.hippocampus/archivist/logs`.
