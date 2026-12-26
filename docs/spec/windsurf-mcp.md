# Windsurf / Cascade MCP (`mcp_config.json`)

**Source:** https://docs.devin.ai/windsurf/plugins/cascade/mcp
(moved from https://docs.windsurf.com/windsurf/cascade/mcp, 2026-12-26; the old
address redirects to https://docs.devin.ai/desktop/devin-local/customizations,
which lists only the Devin Local files)
**Read:** 2026-12-26
**Depends on it:** `windsurf.mcp.no-launch`, `mcp.command-missing`,
`security.hardcoded-secret`, `mcp.literal-env`, `mcp.literal-credential`

## Files

| Scope | Path | Opened by agentscan |
|-------|------|---------------------|
| User (Cascade, Cortex-managed) | `~/.config/devin/mcp_config.json` (`%AppData%/devin/mcp_config.json` on Windows; `$XDG_CONFIG_HOME` honored) | `--global` only, by the Devin CLI reader and under its rules ([devin-mcp.md](devin-mcp.md)); `$XDG_CONFIG_HOME` is not read |
| User (editor discovery only) | `~/.codeium/windsurf/mcp_config.json` (`~/.codeium/windsurf-next/mcp_config.json` for Next, unread) | `--global` only, checked as `windsurf.mcp.*`; not the Cascade-managed file |
| Project | none quoted for Cascade | not invented |
| Devin Local | `.devin/mcp_config.json`, `.devin/mcp_config.local.json`, `~/.config/devin/mcp_config.json` (see [devin-mcp.md](devin-mcp.md)) | the CLI reader covers it |
| Marketplace / admin allowlists / OAuth stores | not project files | unread |

CHANGED-MEANING (2026-11-14): the old quote that Cascade's file is
`~/.codeium/windsurf/mcp_config.json` is replaced. The live Cascade page says:

> Cascade’s Open MCP config file action opens the Cortex-managed file in the
> Devin configuration directory: macOS and Linux:
> `~/.config/devin/mcp_config.json`, or `$XDG_CONFIG_HOME/devin/mcp_config.json`
> when `XDG_CONFIG_HOME` is set.

> The editor’s MCP discovery uses a separate, build-specific file:
> `~/.codeium/windsurf/mcp_config.json` for stable or
> `~/.codeium/windsurf-next/mcp_config.json` for Next.

Rules affected: `windsurf.mcp.no-launch`, `mcp.command-missing`,
`security.hardcoded-secret`, `mcp.literal-env`, `mcp.literal-credential`
(the Windsurf `--global` read targets the editor-discovery path, not the one
Cascade uses).

Known gap: Cascade and Devin CLI share `~/.config/devin/mcp_config.json`, and
the two pages disagree on the remote field. The scanner applies the Devin rule
there, so a Cascade entry with only `serverUrl` is `devin.mcp.no-launch`.

No project MCP path is quoted for Cascade. Do not invent one.

## Shape

Top-level `mcpServers` map.

Quoted official stdio example:

```json
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "<YOUR_PERSONAL_ACCESS_TOKEN>"
      }
    }
  }
}
```

Quoted remote HTTP:

> It’s important to note that for remote HTTP MCPs, the configuration is
> slightly different and requires a `serverUrl` or `url` field.

```json
{
  "mcpServers": {
    "remote-http-mcp": {
      "serverUrl": "<your-server-url>/mcp",
      "headers": {
        "API_KEY": "value"
      }
    }
  }
}
```

Launch is `command` **or** `serverUrl` **or** `url`. No `type` field is
required. Applying Claude's `url`-without-`type` rule is a false positive.

`windsurf.mcp.no-launch` fires when an entry has none of those three fields.

## Interpolation

Quoted:

> Cascade’s Cortex-managed `mcp_config.json` file (by default
> `~/.config/devin/mcp_config.json` on macOS and Linux) handles interpolation of
> environment variables in these fields: `command`, `args`, `env`, `serverUrl`,
> `url`, and `headers`.

The page's example is `"API_KEY": "Bearer ${env:AUTH_TOKEN}"`. The older
two-pattern text with `${file:/path/to/file}` is gone from this page
(2026-11-14); that form is documented on the Devin CLI page
([devin-mcp.md](devin-mcp.md)). Rules affected: `mcp.literal-credential`.

This scanner leaves both patterns unresolved. It does not read
`${file:...}` targets. Interpolated values are not treated as literal
secrets. A secret-named `headers` value that is not interpolated is
`mcp.literal-credential`.

## Unread

- MCP Marketplace / one-click deeplinks
- Team admin allowlists and custom registries
- OAuth credential stores
- Other files under `~/.codeium/` (never open credential dumps)

## Staleness risk: HIGH
