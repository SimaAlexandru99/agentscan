# Zed MCP

**Source:** https://zed.dev/docs/ai/mcp
**Also:** https://github.com/zed-industries/zed/blob/main/docs/src/ai/mcp.md (read 2026-11-14)
**Settings file:** https://zed.dev/docs/reference/all-settings (moved from https://zed.dev/docs/configuring-zed, 2026-12-26)
**Read:** 2026-12-26. Earlier: 2026-11-14
**Depends on it:** `zed.mcp.no-launch`, `mcp.command-missing`, `security.hardcoded-secret`, `mcp.literal-env`

## Files

| Scope | Path | Opened by agentscan |
|-------|------|------------------------------|
| User (Linux, macOS) | `~/.config/zed/settings.json` (or `$XDG_CONFIG_HOME/zed/settings.json`) | `--global` only; the `$XDG_CONFIG_HOME` path is not read |
| User (Windows) | `%APPDATA%\Zed\settings.json` | `--global` only |
| Project | `<worktree>/.zed/settings.json` | yes, whether or not the worktree is trusted, see below |

## Config key

MCP servers live under the top-level `context_servers` object in the Zed
settings file. Quoted example from the page:

> ```
> {
>   "context_servers": {
>     "local-mcp-server": {
>       "command": "some-command",
>       "args": ["arg-1", "arg-2"],
>       "env": {}
>     },
>     "remote-mcp-server": {
>       "url": "https://example.com/mcp",
>       "headers": { "Authorization": "Bearer <token>" }
>     },
>     "remote-mcp-server-with-oauth": {
>       "url": "https://mcp.example.com/mcp"
>     }
>   }
> }
> ```

The page states that entries come from the Settings UI ("Add Local Server" or
"Add Remote Server") and "will create entries in your settings file".

## Entry fields

Local (stdio) entry: `command` (string), `args` (array of strings), `env`
(object). The page shows `command` as a plain string with `args` as a sibling
key, never as an object.

Remote entry: `url` (string), optional `headers` (object). Quoted:

> Note: When a remote MCP server has no configured `"Authorization"` header, Zed will prompt you to authenticate yourself against the MCP server using the standard MCP OAuth flow.

No `source`, `type`, or `transport` key is documented on `context_servers`
entries. `"type": "custom"` appears only under `agent_servers` (External
Agents), not under `context_servers`.

Quoted (all-settings page): "Any server can be turned off with `"enabled": false`."
A server turned off this way gets no `zed.mcp.no-launch` or `mcp.command-missing`.
Secret checks still run on it.

## Settings file syntax

The sentence captured on 2026-11-14 ("JSON with support for `//` comments") is
gone from the page the old URL now leads to. That page lists
`**/.zed/*.json` and Zed's own `settings.json` under the `JSONC` file type.
agentscan reads the file as JSONC.

## Project settings and trust

Quoted from https://zed.dev/docs/worktree-trust:

> Every worktree opened may contain a `.zed/settings.json` file with extra configuration options that may require installing and spawning language servers or MCP servers.

And from its restricted mode list:

> Project settings (`.zed/settings.json`) from being parsed and applied

Project settings are not applied until the worktree is trusted. The old
statement that project settings cover only editor behavior and language tooling
is gone from the page. agentscan reads the project file regardless of trust.

## Tool permissions key

Quoted:

> MCP tools use the key format `mcp:<server>:<tool_name>` — for example, `mcp:github:create_issue`.

## Unverified

- Whether `command` also accepts an object form such as `{path, args, env}`. Not shown in any official page read.
- Whether a `type` or `transport` key is accepted or required on remote entries. Not documented.
- Whether `$VAR` / `${VAR}` interpolation works in `env` or `headers` values. Not documented.
- `~/.zed/settings.json` on macOS: not documented; the docs list `~/.config/zed/settings.json` for macOS.
- The `zed.dev/docs/ai/rules` URL now returns 404; project instructions moved to `zed.dev/docs/ai/instructions` (see zed-rules.md).

## Staleness risk: HIGH

## Extension-provided servers

Quoted (https://zed.dev/docs/ai/mcp, "As Extensions"):

> One of the ways you can use MCP servers in Zed is by exposing them as an extension.

Quoted (all-settings page): "For servers installed from extensions, the
configuration form Zed shows after installation stores the extension’s options in
the entry’s `settings` object."

An installed extension's entry in `context_servers` carries only `settings`
(plus `enabled` / `remote`), with no `command` or `url`. agentscan treats such
an entry as launchable, so `zed.mcp.no-launch` does not fire on it. Secrets in
`settings` are still checked.

`command` as an object with a string `path` (`{path, args, env}`) is under
Unverified above, so agentscan treats it as launchable rather than erroring.
