# Antigravity MCP

**Source:** https://antigravity.google/docs/mcp
**Read:** 2026-12-26
**Depends on it:** `antigravity.mcp.no-launch`, `mcp.command-missing`, `security.hardcoded-secret`, `mcp.literal-env`

## Project file

Workspace local setup: `.agents/mcp_config.json`.
Global: `~/.gemini/config/mcp_config.json` — opened under `--global` only.

## Shape

Top-level `mcpServers`. Each entry's transport is **one required** of:

- `command` (string) — stdio
- `serverUrl` (string) — remote Streamable HTTP

Quoted:

> Each server entry under `mcpServers` must specify one transport property
> (`command` for a local `stdio` server, or `serverUrl` for a remote
> Streamable HTTP server) and can include any of the optional properties below:

> Endpoint URL of a remote MCP server that uses the Streamable HTTP transport.
> You can also use `url`.

`url` is an alias of `serverUrl`. An entry with only `url` is launchable.
Quoted (2026-11-14, no longer on the page on 2026-12-01):

> The legacy HTTP+SSE transport and the httpUrl field aren't supported.

The 2026-12-26 page still lists only `command`, `serverUrl`, and `url` as launch
fields, so an entry that has only `httpUrl` stays
`antigravity.mcp.no-launch`.

Optional fields include `args`, `env`, `cwd`, `headers`, `authProviderType`,
`oauth`, `disabled`, `enabledTools`, `disabledTools`, `tools`,
`timeoutSeconds`. None of the tool or timeout keys is checked. A literal
`oauth.clientSecret` is not checked by `mcp.literal-credential`.

## Disabled servers

Quoted (2026-12-26), `disabled`:

> When `true`, suspends the server connection without removing its configuration
> from `mcp_config.json`.

An entry with `disabled: true` gets no `antigravity.mcp.no-launch` or
`mcp.command-missing`. Secret checks still run on it.

## Staleness risk: HIGH
