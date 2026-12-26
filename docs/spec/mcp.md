# MCP configuration

**Source:** https://code.claude.com/docs/en/mcp
**Read:** 2026-12-26 (transports, reserved names and scope order unchanged; `sdk` entries and local-scope wording changed)
**Depends on it:** `claude.mcp.no-launch`, `claude.mcp.url-without-type`, `claude.mcp.reserved-name`, `mcp.hardcoded-secret`, `mcp.literal-env`, `mcp.literal-credential`, `mcp.command-missing`

## Shared path `.mcp.json`

`.mcp.json` is also Command Code's project-scope MCP file. Do not assume
the path is Claude-only. Command Code documents `transport: "http" | "stdio"`
with `type` as an alias; a valid Command Code HTTP entry has `transport` and
`url` and no `type`. That shape must not emit `claude.mcp.url-without-type`.
See [commandcode-mcp.md](commandcode-mcp.md). `.claude/mcp.json` remains
Claude-only and still requires `type` for a remote `url`.

## Top-level key

`mcpServers`. The string `"servers"` (the VS Code spelling) does not appear in
the Claude Code MCP reference.

```json
{
  "mcpServers": {
    "database-tools": {
      "command": "${CLAUDE_PLUGIN_ROOT}/servers/db-server",
      "args": ["--config", "${CLAUDE_PLUGIN_ROOT}/config.json"],
      "env": { "DB_URL": "${DB_URL}" }
    }
  }
}
```

Environment indirection with `${VAR}` is the documented shape — which is what
`mcp.literal-env` looks for the absence of. Path-like `command` values (relative
or absolute filesystem paths) are what `mcp.command-missing` compares to disk;
bare PATH binaries (`npx`, `uvx`, `node`) and unresolved env vars such as
`${CLAUDE_PLUGIN_ROOT}` are not checked — the tool refuses to invent a PATH
lookup.

`mcp.literal-credential` is the same judgement on `headers`, `http_headers`,
and `auth` string maps: a secret-named key (or `Authorization` /
`Proxy-Authorization`) whose value is not interpolation. Cursor documents
optional remote `headers` and tells operators not to hardcode secrets;
Windsurf's remote example puts `API_KEY` under `headers`; Grok interpolates
`${VAR}` and `{{session_id}}` in `headers`. Field paths are reported; values
are never echoed. Token-shaped literals still fire `security.hardcoded-secret`
first.

Two more forms count as references since 2026-12-26: a hyphenated
`${env:api-key}` ([cursor-mcp.md](cursor-mcp.md)) and `${command:...}`
([vscode-mcp.md](vscode-mcp.md)). `${amp:id-token}` counts only in an Amp server
([amp-mcp.md](amp-mcp.md)).

OAuth client secrets are deliberately unchecked: Codex
`oauth.client_secret`, Devin `oauthClientSecret` and Antigravity
`oauth.clientSecret` are caught only when the value has a known token shape.

Launch, command and other runtime checks skip a server its tool does not
connect: `disabled: true` in Devin and Antigravity files, and Gemini
`mcp.excluded` / `mcp.allowed`. Secret and literal checks still run on it.
`budget.mcp` still counts it. The same switch is not read in Codex
(`enabled = false`), OpenCode V2 and Factory (`disabled: true`) files, so a
switched-off server there can still be reported.

## Transports

`stdio` (the default when `type` is absent), `http`, `sse`, `ws`, and
`streamable-http` as an alias for `http`.

Quoted (read 2026-09-02):

> When configuring MCP servers via JSON in `.mcp.json`, `~/.claude.json`, or
> `claude mcp add-json`, the `type` field accepts `streamable-http` as an alias
> for `http`. The MCP specification uses the name `streamable-http` for this
> transport, so configurations copied from server documentation work without
> modification.

agentscan opens `~/.claude.json` only under `--global` / `includeGlobal`.
It reads top-level `mcpServers` (user scope) and, when present,
`projects.<path>.mcpServers` (local scope) only for keys that normalize
to the scanned project root, start directory, or scan boundary. Other
projects' local servers stay unread. If both keys are absent the file
is ignored — it is a mixed user file, not an MCP-only document, and a
missing `mcpServers` is not `config.unreadable`. Same-name servers in
project `.mcp.json`, user scope, and matching local scope are all
inventoried (`claudeMcpLayer` distinguishes the home-file layers).

Changed 2026-12-01, "Scope hierarchy and precedence": "When the same server is
defined in more than one place, Claude Code connects to it once, using the
definition from the highest-precedence source. The entire server entry from
that source is used; fields are not merged across scopes." Order: local,
project, user, plugin-provided, claude.ai connectors. agentscan does not yet
shadow lower-scope same-name MCP entries, so a broken user-scope copy of a
server that a local entry overrides can still be reported. Follow-up, not acted
on here.

Quoted (2026-12-26): "Only an SDK host application, such as an Agent SDK
application or the desktop app, can register an in-process `"type": "sdk"`
server. Claude Code skips a `"type": "sdk"` entry in `.mcp.json`,
`~/.claude.json`, or settings". An `sdk` entry in `.mcp.json` is reported as
`commandcode.mcp.invalid-transport`; there is no Claude-specific message.

Quoted:

> Local scope is the default. A local-scoped server loads only in the
> project where you added it and stays private to you. Claude Code stores
> it in `~/.claude.json` under that project's path.

> Your configuration directory, `~/.claude` unless you set
> `CLAUDE_CONFIG_DIR`

`CLAUDE_CONFIG_DIR` relocates the `~/.claude` directory (settings, skills,
agents, memory, rules, commands). The SDK page (read 2026-11-12) also
relocates the global `~/.claude.json` config with that variable, so
`--global` reads `$CLAUDE_CONFIG_DIR/.claude.json` when it is set and
`join(homedir(), ".claude.json")` when it is not.

`CLAUDE_MCP_TRANSPORTS` therefore includes `streamable-http`. Before
2026-09-02 it did not, and a shared `.mcp.json` entry with
`"type": "streamable-http"` was reported as `commandcode.mcp.invalid-transport`
at severity error — a false positive on a documented, working Claude config.

The page also notes the SSE transport is deprecated in favour of HTTP; that is
guidance, not a load failure, and this scanner does not report `sse`.

## Reserved server names

Quoted (read 2026-08-31):

> Reserved names: Claude Code reserves the names of its built-in servers,
> including `workspace`, `claude-in-chrome`, `computer-use`, `Claude Preview`,
> and `Claude Browser`. If your configuration defines a server with a reserved
> name, Claude Code skips it at load time and shows a warning asking you to
> rename it.

`claude.mcp.reserved-name` applies to Claude-consumed MCP (`claude-json` and
shared `mcp-json` when `consumedBy` includes `claude`). Exact name match.

## `url` without `type` is a configuration error

Quoted:

> A JSON entry that has a `url` but no `type` is a configuration error, because
> Claude Code reads an entry with no `type` as a stdio server. Claude Code skips
> that server and reports `MCP server "<name>" has a "url" but no "type"; add
> "type": "http" (or "sse" / "ws") to this entry`.

This is `mcp.url-without-type`, severity error. Zero occurrences across the 17
projects measured — it is here because the failure is silent at scan time, not
because it is common.

Before v2.1.202 the same misconfiguration surfaced as
`command: expected string, received undefined`, which is why `mcp.no-launch`
(neither `command` nor `url`) is a separate, still-valid check.

## `command` path missing on disk

`mcp.command-missing` is an internal-consistency check, same shape as
`hook.missing-script`: a config entry asserts a filesystem path, and the path
is not a file. It does **not** claim to know whether a bare binary on `PATH`
would launch — that would require a PATH search this tool refuses to invent.

Only path-like values are eligible (`./server`, `bin/server`, absolute paths,
`$CLAUDE_PROJECT_DIR/...`). Shell metacharacters and spaces skip the check.

## What this tool does not claim

Schema and secrets checks (`mcp.no-launch`, `mcp.url-without-type`,
`mcp.hardcoded-secret`, `mcp.literal-env`, `mcp.literal-credential`) judge
whether an entry is **misconfigured / unlaunchable by schema**. They do not
spawn servers or prove that a correctly shaped entry will start at runtime.
Marketing copy should say the same.

## Not verified

Whether other agent runtimes accept a `servers` key at one of the default
`mcpPaths`. If a user reports a false `mcp.no-launch` on a config that works for
them, that is the first thing to check — the bare-object fallback in
`parseMcpServers` would read a wrapper key as a server name.
