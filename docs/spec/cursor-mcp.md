# Cursor MCP

**Source:** https://docs.grok.com/build/agents-window/mcp (moved from https://cursor.com/docs/mcp, 2026-12-26)
**Read:** 2026-12-26 (shape, launch fields and paths unchanged). Earlier: 2026-12-01
**Depends on it:** `cursor.mcp.no-launch`, `mcp.command-missing`, `security.hardcoded-secret`, `mcp.literal-env`, `mcp.literal-credential`

## Project file

`.cursor/mcp.json` in the project. Global `~/.cursor/mcp.json` is opened
under `--global` / `includeGlobal` and uses the same `cursor-json` profile.
The page shows no `version` field, so a missing one is not a finding.

## Shape

Top-level `mcpServers`. Official examples:

- stdio: `command`, optional `args`, `env`, `envFile` (STDIO only:
  "Remote servers (HTTP/SSE) do not support `envFile`.")
- remote: `url`, optional `headers`
- OAuth / `auth` object with secret-named keys such as `CLIENT_SECRET`

Config interpolation (not secrets): `${env:NAME}`, `${userHome}`,
`${workspaceFolder}`, `${workspaceFolderBasename}`, `${pathSeparator}`, `${/}`. The
STDIO table's own `env` example is `{"API_KEY": "${env:api-key}"}`, so a hyphen
in the variable name is accepted (corrected 2026-12-26; it was reported as a
literal).
A literal under `headers` or `auth` is `mcp.literal-credential` (field path
only; the value is never echoed).

The STDIO field table lists `type` as required for stdio. The remote example
uses `url` **without** `type`. Do **not** apply Claude's
`url`-without-`type` skip rule here — that sentence is not on this page.

Quoted, on static OAuth: "Use environment variables for Client ID and Client
Secret instead of hardcoding them."

## Staleness risk: HIGH
