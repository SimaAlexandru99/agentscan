# Command Code MCP

**Source:** https://commandcode.ai/docs/mcp
**Read:** 2026-12-01 (re-read after a page change; no captured fact changed). Earlier: 2026-11-14
**Depends on it:** `commandcode.mcp.no-launch`, `commandcode.mcp.invalid-transport`, `commandcode.mcp.http-without-url`, `commandcode.mcp.stdio-without-command`, `mcp.literal-credential`

Also consulted: https://commandcode.ai/docs/settings (scopes, inline `mcp.servers`, files this scanner must not open)

## Shared project file

Project-scope MCP is `.mcp.json` at the Command Code project root (git root,
or cwd outside a git repo), wrapper `mcpServers`. Nested package `.mcp.json`
is not Command Code project MCP; Claude may still consume it.
This path is **not Claude-only**. Command Code writes it for `--scope project`.
Claude Code also uses `.mcp.json`. A check keyed only to Claude on this path
is a false positive on valid Command Code config.

## Transports

CLI `--transport` accepts `stdio` or `http`. Default is `stdio`.

Quoted:

> The JSON accepts `type` as an alias for `transport`.

Official project-scope example:

```json
{
  "mcpServers": {
    "stripe": {
      "transport": "http",
      "url": "https://mcp.stripe.com"
    }
  }
}
```

That entry has a `url` and no `type`. It must not emit
`claude.mcp.url-without-type`.

HTTP schema (docs Config Schema tab): `transport: "http"`, `url`, optional
`enabled`, `headers`, `env`. Stdio is the other documented transport and is
specified with `command` (CLI stdio add, and the stdio JSON tab).

Do not treat `sse` / `ws` / `streamable-http` on a shared `.mcp.json` as a
Command Code error: those are Claude transports on the same path. Prefer skip
over a false positive. An unknown value such as `"ftp"` is invalid for both
consumers.

### `sse` on Command Code-only files

The `--transport` table lists only `stdio` and `http`, but the same page also
says (read 2026-09-02):

> OAuth works with HTTP and SSE transport servers

That sentence names SSE as a transport Command Code connects to, so a
`transport: "sse"` entry in `~/.commandcode/mcp.json` or inline settings
`mcp.servers` is **skipped** (`COMMANDCODE_TOLERATED_MCP_TRANSPORTS`), not
reported as `commandcode.mcp.invalid-transport`. The page does not publish
`sse` as a JSON value outright, so this is a tolerance, not a claim that it is
supported. Re-read when the transport table changes.

## Scopes

| Scope | File | When agentscan reads it |
|-------|------|-------------------------|
| project | `.mcp.json` | always (shared MCP JSON profile) |
| user | `~/.commandcode/mcp.json` | `--global` / `includeGlobal` |
| settings inline | `mcp.servers` in the settings.json family | always for project files; user settings under `--global` |
| local | `~/.commandcode/projects/{project}/mcp.json` | unread — slug encoding is unpublished |

The sessions page says local state is "keyed by a slug of the working
directory" but does not publish the encoding. Until it does, do **not**
invent a slug or scan sibling `projects/*` directories.

MCP precedence (low → high), quoted from settings:

> settings.json `mcp.servers` < user `mcp.json` < project `.mcp.json` < local `projects/{project}/mcp.json`

Settings layers among themselves: `settings.local.json` > project
`settings.json` > user `settings.json`.

agentscan inventories each readable source and sets `effective`.
Spec/runtime error checks (`commandcode.mcp.*`, `commandcode.mcp.no-launch`,
`mcp.command-missing`, `claude.mcp.no-launch` / `claude.mcp.url-without-type`
on a Command Code-ranked entry) do not claim a shadowed definition is
currently breaking the runtime. Security checks (`security.hardcoded-secret`,
`mcp.literal-env`) may still inspect all readable config.

## Do not read

`~/.commandcode/auth.json`, `~/.commandcode/mcp-tokens.json`, and other token
files. OAuth client secrets are stripped from project `.mcp.json` and stored
in `mcp-tokens.json`. Scanning those files would copy secrets into facts.

## What this tool does not claim

It does not spawn servers, complete OAuth, or prove a correctly shaped entry
will connect. `${VAR}` in config values is resolved at Command Code runtime.

The documented local file `~/.commandcode/projects/{project}/mcp.json` is
unread because the slug encoding is unpublished. Do not describe that unread
location as schema or project-discovery coverage.

## Staleness risk: HIGH
