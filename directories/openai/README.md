# Hippocampus — long-term memory for AI agents

Hippocampus gives your agent persistent memory across sessions. It **recalls**
relevant past context before answering and **retains** durable facts as you work,
backed by a retain / recall / reflect memory engine.

## How it works
- One remote MCP server exposes the full tool surface (retain, recall, reflect,
  mental models, directives, and management tools).
- Each agent gets its own **memory bank**, named by agent id, so memories stay
  separated per agent.
- Recall fuses several retrieval channels; reflection consolidates memories into
  mental models over time.

## Connect (ChatGPT / Codex)
- Server: `https://api.nighthawklabs.org/memory/mcp/chatgpt`
- Auth: OAuth 2.0 (Clerk). The connector sends a URL and an OAuth token.

## Support & privacy
- Support: contact@nighthawklabs.org
- Privacy: https://mission-control.nighthawklabs.org/privacy

MIT licensed. See `LICENSE`.