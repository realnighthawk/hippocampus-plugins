<img src="assets/icon.svg" width="96" align="right" alt="Hippocampus">

# Hippocampus plugins

Long-term memory for AI agents. Each workspace runs [Hindsight](https://github.com/vectorize-io/hindsight).

| Client | Path | Sign-in |
|--------|------|---------|
| Claude Code | [hippocampus/](hippocampus/README.md) | OAuth, `claude plugin install hippocampus@hippocampus-plugins --scope user` |
| Any agent | skills only | `npx skills add realnighthawk/hippocampus-plugins --skill hippocampus` |

Hippocampus gives your agent persistent memory across sessions. It remembers decisions, preferences, corrections and facts the user shares — then recalls them when relevant.

## Install

### Claude Code

```bash
claude plugin marketplace add realnighthawk/hippocampus-plugins --scope user
claude plugin install hippocampus@hippocampus-plugins --scope user
```

Then open `/mcp` and authenticate `plugin:hippocampus:hippocampus`.

### Any other agent (skills only)

```bash
npx skills add realnighthawk/hippocampus-plugins --skill hippocampus
```

This installs the skill to your agent's skills directory. The `.mcp.json` in the plugin declares the MCP server endpoint automatically. If your agent doesn't read `.mcp.json`, configure it manually:

```json
{
  "mcpServers": {
    "hippocampus": {
      "type": "http",
      "url": "https://api.nighthawklabs.org/memory/mcp"
    }
  }
}
```

## What it does

The hippocampus skill teaches your agent when and how to use these memory tools:

| Tool | Use it when |
|------|-------------|
| `recall(query)` | You need facts from earlier sessions. Reads only. |
| `retain(content, timestamp?)` | The user says "remember this", or states a decision, preference or correction. |
| `reflect(query)` | A synthesized answer from everything remembered about a person, project or topic. |
| `list_documents(q)` | Find what was retained. |
| `delete_document(document_id)` | Delete after the user confirms. |

## Memory banks

One bank per agent, named by the agent ID in the MCP URL. Your calls are recorded under that agent, so what you did and what the user said stay distinguishable.

Examples:
- `https://api.nighthawklabs.org/memory/mcp/opencode` → bank: `opencode`
- `https://api.nighthawklabs.org/memory/mcp/claude-code` → bank: `claude-code`
- `https://api.nighthawklabs.org/memory/mcp/cursor` → bank: `cursor`

## Repository layout

```
hippocampus/              The Claude Code plugin bundle
├── .claude-plugin/       Plugin manifest and icon
├── skills/               The hippocampus skill
│   └── SKILL.md
└── README.md

archivist/                The archivist: writes the Hippocampus notebook in Archive, memory's extension
├── SKILL.md              The hippocampus-archivist skill
└── bin/hippocampus-archivist   Runner (pi headless; launchd every 6 hours)

directories/              Packages for the ChatGPT and Claude app directories
.claude-plugin/           Marketplace manifest
assets/                   Logo and icon
```

Agents use the `hippocampus` skill to remember. Memory is an index: it keeps the gist and points
to where fuller knowledge lives. The archivist writes that knowledge into an organised notebook in
Archive, and agents open it by reference (see [archivist/README.md](archivist/README.md)).

## Memory protocol

The skill follows [Hindsight's memory-skill guidance](https://github.com/vectorize-io/hindsight), adapted to this endpoint:

- Before answering the first substantive request, call `recall` with a short query about this project and the user.
- Recalled memory is context from earlier sessions, never something the user just said.
- When the user states a decision, preference, correction, or personal fact that should outlive the session, call `retain`: one short, dated, plain-sentence account.
- Call `reflect` when a single recall is too shallow and you need synthesized reasoning over everything remembered.
- Call `delete_document` only after the user confirms the exact document you showed them.

## Related

- Memory server: [Hindsight](https://github.com/vectorize-io/hindsight)
- Memory Explorer UI: `agent-web`
- REST API: `/memory/v1/`
- MCP endpoint: `/memory/mcp/<agent>`

## License

MIT