# Continue MCP (YAML)

**Source:** https://docs.continue.dev/customize/deep-dives/mcp
**Also:** https://docs.continue.dev/reference (block `uses:` syntax)
**Read:** 2026-12-02 — Confirmed YAML block metadata and JSON import.
**Depends on it:** `continue.mcp.no-launch`, `continue.mcp.missing-block-metadata`

## Project files

Workspace files used here:

- `.continue/config.yaml` — `mcpServers` array
- `.continue/mcpServers/*.{yaml,yml,json}` — one file per block, including
  YAML copied from the Continue registry **and** JSON copied from other tools

## Standalone YAML block metadata

Quoted:

> When creating a standalone block file in `.continue/mcpServers/`, remember to
> include the required metadata fields (`name`, `version`, `schema`) as shown in
> the Quick Start example above.

`continue.mcp.missing-block-metadata` applies **only** to standalone
`.continue/mcpServers/*.yaml` / `*.yml` documents. It does **not** apply to:

- copied JSON MCP configs in the same directory
- inline `mcpServers` in `.continue/config.yaml`

## Shape

Quoted properties:

- `name` — display name
- `command` — start the stdio server
- `args` — optional
- `type` — `sse`, `stdio`, or `streamable-http`
- `url` — for remote transports
- `uses` — hub block reference

Launch is `command`, `url`, or `uses`. A `uses:` block is a
`registry-reference`, not a missing launch field.

As of 2026-09-02 the MCP deep-dive no longer shows a `uses:` MCP example; the
syntax is documented on the config reference page for every block type
(`- uses: owner/slug`, `- uses: file://...`). It stays accepted here because
reporting a hub-referenced server as "no launch" would be a false positive. Official command examples
use `npx` / `uvx` and `${{ secrets.NAME }}` interpolation (not a literal secret).

Quoted JSON copy-in:

> If you're coming from another tool that uses JSON MCP format configuration
> files (like Claude Desktop, Cursor, or Cline), you can copy those JSON config
> files directly into your `.continue/mcpServers/` directory […] and Continue
> will automatically pick them up.

`uses:` is a Continue registry field only. The same key on Claude, VS Code,
Cursor, Codex, Gemini, Antigravity, or OpenCode is not a launch method.

Do not apply Claude's `url`-without-`type` rule.

## Staleness risk: HIGH
