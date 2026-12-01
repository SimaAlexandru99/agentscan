# Cursor MCP

**Source:** https://cursor.com/docs/mcp (moved 2026-11-14 from `/docs/context/mcp`, 308 redirect)
**Read:** 2026-12-01 (re-read after a page change; no captured fact changed). Earlier: 2026-11-14
**Re-read:** 2026-11-12. The page still says create `~/.cursor/mcp.json` for
tools available everywhere. `version` is not a required field.
**Depends on it:** `cursor.mcp.no-launch`, `mcp.command-missing`, `security.hardcoded-secret`, `mcp.literal-env`, `mcp.literal-credential`

## Project file

`.cursor/mcp.json` in the project. Global `~/.cursor/mcp.json` is opened
under `--global` / `includeGlobal` and uses the same `cursor-json` profile.
A missing `version` is not a finding.

## Shape

Top-level `mcpServers`. Official examples:

- stdio: `command`, optional `args`, `env`, `envFile` (STDIO only; added to the
  live page 2026-11-14; "Remote servers (HTTP/SSE) do not support envFile.")
- remote: `url`, optional `headers`
- OAuth / `auth` object with secret-named keys such as `CLIENT_SECRET`

Config interpolation (not secrets): `${env:NAME}`, `${userHome}`,
`${workspaceFolder}`, `${workspaceFolderBasename}`, `${pathSeparator}`, `${/}`.
A literal under `headers` or `auth` is `mcp.literal-credential` (field path
only; the value is never echoed).

The STDIO field table lists `type` as required for stdio. The remote example
uses `url` **without** `type`. Do **not** apply Claude's
`url`-without-`type` skip rule here — that sentence is not on this page.

Official security line: use environment variables for secrets, never hardcode
them.

## Staleness risk: HIGH
