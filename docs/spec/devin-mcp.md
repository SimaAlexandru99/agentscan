# Devin CLI MCP

**Source:** https://docs.devin.ai/cli/extensibility/mcp/configuration
**Read:** 2026-12-26
**Depends on it:** `devin.mcp.no-launch`, `mcp.command-missing`, `security.hardcoded-secret`, `mcp.literal-env`

`mcpServers` entries found in the main config files are migrated to the
dedicated files automatically on startup. `${env:VAR}` and `${file:/path}`
expansion applies to `oauthClientSecret` and `oauthResource`.

JetBrains Cascade `serverUrl` stays [windsurf-mcp.md](windsurf-mcp.md). This
page's remote field is `url`.

## Files

| Scope | Path | Opened by agentscan |
|-------|------|---------------------|
| Project | `.devin/mcp_config.json`, `.devin/mcp_config.local.json` | yes |
| Project, pre-v3000.3 | `mcpServers` inside `.devin/config.json` and `.devin/config.local.json` | yes, only when the key is present |
| User | `~/.config/devin/mcp_config.json` and `mcpServers` in `~/.config/devin/config.json` | `--global` only |

A config file with hooks and no `mcpServers` is not a shape error. Windows
`%APPDATA%\devin\` is unread.

## Shape

Top-level `mcpServers`. Local servers require `command`. Remote servers
require `url`. Optional `transport` is `"http"` (default) or `"sse"`. Both
are valid. No transport check. `serverUrl` is not a launch field here: an
entry with only `serverUrl` is `devin.mcp.no-launch`.

## Disabled servers

Quoted (2026-12-26):

> A disabled server is skipped during tool discovery — its tools won’t appear
> and the server process won’t be started.

> This sets the `"disabled": true` flag on the server entry in the config file.

An entry with `disabled: true` gets no `devin.mcp.no-launch` or
`mcp.command-missing`. Secret checks still run on it. Any other value leaves the
server on. The flag counts only in its own file: a server disabled in
`.devin/mcp_config.local.json` is still checked where `.devin/mcp_config.json`
defines it.

## Deliberately unchecked, and known gaps

- A literal `oauthClientSecret`. The page says "Don’t commit a client secret to a
  shared config". `mcp.literal-credential` reads only `headers`, `http_headers`
  and `auth`; `security.hardcoded-secret` still catches known token shapes.
- The page says of `.devin/mcp_config.local.json`: "use these for personal API keys".
  `mcp.literal-env` still warns there.
- `disabledTools`, `oauthClientId`, `oauthResource`, `oauthScopes`.
