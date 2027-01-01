# Hippocampus plugin

Long-term memory for Claude Code and other agents.

## Install

```bash
claude plugin marketplace add realnighthawk/hippocampus-plugins --scope user
claude plugin install hippocampus@hippocampus-plugins --scope user
```

Then open `/mcp` and authenticate `plugin:hippocampus:hippocampus`.

## What it does

Gives your agent persistent memory across sessions using Hindsight. The agent can:

- **Recall** facts from earlier sessions when relevant
- **Retain** decisions, preferences, corrections and personal facts
- **Reflect** to synthesize answers from everything remembered
- **List and delete** memories with user confirmation

## Memory tools

| Tool | Use it when |
|------|-------------|
| `recall(query)` | You need facts from earlier sessions. Reads only. |
| `retain(content, timestamp?)` | The user says "remember this", or states a decision, preference or correction. |
| `reflect(query)` | A synthesized answer from everything remembered about a person, project or topic. |
| `list_documents(q)` | Find what was retained. |
| `delete_document(document_id)` | Delete after the user confirms. |

## Sessions (Claude Code)

The plugin records each Claude Code conversation as a session, with two hooks:

- **When you submit a prompt**, the prompt is appended to the session.
- **When Claude's turn ends**, the reply is appended and the turn is closed.

Memory saves the conversation in batches (every 10 turns, and after 10 minutes of quiet) and
learns from each batch's new turns only. A repeated hook stores nothing twice.

The hooks call the plugin's own `hippocampus` MCP server, so they need no token of their own. They
do nothing until that server is authenticated: run `/mcp` once and sign in. Tool calls and tool
output are never sent, only what you and Claude said.

## Memory banks

One bank per agent, named by the agent ID. Your calls are recorded under that agent, so what you did and what the user said stay distinguishable.

## Privacy

- Memories are stored in your workspace's Hindsight instance
- Each agent has its own memory bank
- You can list and delete any memory
- No memory is shared between agents

## License

MIT