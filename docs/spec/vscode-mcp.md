# VS Code / Copilot MCP

**Source:** https://code.visualstudio.com/docs/agents/reference/mcp-configuration
**Read:** 2026-12-26 (example replaced; page now centred on the portable format; launch fields unchanged). Earlier: 2026-12-02
**Depends on it:** `vscode.mcp.no-launch`, `mcp.command-missing`, `security.hardcoded-secret`, `mcp.literal-env`

## Two formats

From the page (paraphrased):

- VS Code format: `.vscode/mcp.json`, top-level `servers`. The Copilot harness
  does not read this file directly. VS Code forwards eligible servers.
  `servers` stays the key. Do not read `mcpServers` out of this file.
- Portable Copilot format: workspace-root `.mcp.json` and user
  `$COPILOT_HOME/mcp-config.json` (fallback `~/.copilot/mcp-config.json`),
  top-level `mcpServers`. Copilot reads the portable format directly.

Workspace `.mcp.json` stays the shared `mcp-json` profile (Claude and
Command Code). It is not given `consumedBy: vscode`, so `vscode.mcp.no-launch`
does not fire on a Claude `.mcp.json`. The user file is `copilot-json`,
opened under `--global` only, and shares `vscode.mcp.no-launch`. Launch is
`command` or `url`. Claude `url-without-type` does not apply.

## Project file

`.vscode/mcp.json`. Top-level key is `servers`, not `mcpServers`. The page now files this
format under the deprecated Local harness. Official example:

```json
{
  "servers": {
    "playwright": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@playwright/mcp@latest"]
    }
  }
}
```

The remote example is `{ "type": "http", "url": "https://mcp.context7.com/mcp" }`.

Launch is `command` (stdio) or `url` (remote). Optional `cwd` and OS overrides
(`windows` / `linux` / `osx`) are honoured when path-checking a script; the
page documents `cwd` but no longer names the OS overrides.
Unresolved interpolations in `cwd` (`${workspaceFolder}`, `${env:…}`) skip the
existence check rather than invent a path. An OS-specific launch that does not
match `process.platform` is inventoried but not existence-checked — Windows
`.\scripts\server.js` / UNC script paths on Linux, and POSIX `/home/…` paths
on Windows, do not emit `mcp.command-missing`. Host-matching overrides and
platform-neutral launches stay fully checked. Windows drive and UNC cwd
values are not joined as relative POSIX paths when the scanner is running on
Linux or macOS.

Quoted: "Do not commit tokens, passwords, or populated authentication headers."
The editor format documents `${input:...}`, `${command:...}`, `${env:NAME}` and
`envFile`. `${input:...}` and `${command:...}` are interpolation, not a literal
secret (`${command:...}` added 2026-12-26).

Not checked: the page rejects definitions that need `${input:...}` or
`${command:...}` when forwarding them to Copilot, and says not to copy `inputs`,
`envFile`, `dev`, or `sandboxEnabled` into a portable file.

`uses:` is not a VS Code launch field.

The file is often JSONC (comments). A comment must not make the scan report
`config.unreadable`.

## What this tool does not claim

Claude's `url` without `type` skip behaviour is **not** documented on this
page. Do not emit `claude.mcp.url-without-type` for `vscode-json`.

## Staleness risk: HIGH
