# Copilot CLI MCP

**Source:** https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-config-dir-reference
**Read:** 2026-12-26 (server shape and variable expansion now on the page). Earlier: 2026-12-01
**Depends on it:** `vscode.mcp.no-launch`, `mcp.command-missing`

Quoted (`mcp-config.json` section):

> Defines MCP (Model Context Protocol) servers available at the user level.
> These servers are available in all your sessions, regardless of which project
> directory you're in. Project-level MCP configurations (in `.mcp.json` or
> `.github/mcp.json`) take precedence over user-level definitions when server
> names conflict.

## Files

| Scope | Path | Read by agentscan |
|-------|------|-------------------|
| Project | `.github/mcp.json` | yes, as `copilot-json` (same shape as `~/.copilot/mcp-config.json`) |
| Project | `.mcp.json` | yes, through the shared workspace-root reader (see [vscode-mcp.md](vscode-mcp.md)) |
| User | `~/.copilot/mcp-config.json` | `--global` only |

## Shape

Quoted: "Server definitions are keyed by server name inside a top-level
`mcpServers` object:"

```json
{
  "mcpServers": {
    "my-server": {
      "command": "npx",
      "args": ["-y", "@example/mcp-server"],
      "tools": ["*"]
    }
  }
}
```

Quoted: "Configuration values support shell-style environment variable
expansion."

| Syntax | Description |
|--------|-------------|
| `$VAR` | "Expands to the value of the `VAR` environment variable." |
| `${VAR}` | "Expands to the value of the `VAR` environment variable." |
| `${VAR:-default}` | "Expands to the value of `VAR`, or `default` if the variable is undefined." |

All three are references, not literals. (VS Code's page advises the braced form:
its own MCP client "treats bare `$NAME` as literal text".) The page shows the
shape for the user file; `.github/mcp.json` is read the same way. `tools` and
the `disabledMcpServers` setting are not checked.
