# Gemini CLI MCP

**Source:** https://github.com/google-gemini/gemini-cli/blob/main/docs/tools/mcp-server.md
**Also:** https://geminicli.com/docs/tools/mcp-server/
**Read:** 2026-12-26
**Depends on it:** `gemini.mcp.no-launch`, `gemini.mcp.underscore-alias`, `mcp.literal-env`

## Project file

Project config: `.gemini/settings.json` (`mcpServers` object).

`settings.json` is Gemini CLI's general settings file and `mcpServers` is one
optional key in it, so a file without that key (including `{}`) has no servers
and is not `config.unreadable` (fixed 2026-12-01). A present `mcpServers` that
is not an object is still a shape error. An empty `{}` is likewise a complete,
server-less file for every MCP profile.
User config `~/.gemini/settings.json` is opened under `--global` (hooks and
MCP together). `~/.gemini/mcp-oauth-tokens.json` is never opened.

## Launch fields

Quoted configuration properties, "Required (one of the following)":

- `command` (string): Path to the executable for Stdio transport
- `url` (string): SSE endpoint URL (for example, `"http://localhost:8080/sse"`)
- `httpUrl` (string): HTTP streaming endpoint URL

An entry with none of those three is not launchable by this schema, except an
extension override (below).
Do not apply Claude's `url`-without-`type` rule.

Official example uses `npx` and `$VAR` / env indirection for secrets.

## Extension overrides

Quoted (2026-12-26):

> If an MCP server is provided by an extension (for example, the
> `google-workspace` extension), you can still override its settings in your
> local `settings.json`. Gemini CLI merges your local configuration with the
> extension's defaults:

The page's example entry holds only `excludeTools`. An entry whose keys are all
among `excludeTools`, `includeTools`, `env`, `timeout`, `trust`, `cwd`,
`authProviderType`, `targetAudience`, and `targetServiceAccount` (at least one) is
treated as an override and gets no `gemini.mcp.no-launch`. The last four are strings,
so this line covers them: "Scalar properties: Properties like `command`, `url`, and
`timeout` are replaced by your local values if provided." `headers` is an object with
no merge rule on the page, so an entry with only `headers` is still reported. The scanner does
not read installed extensions, so it cannot confirm that the server exists. An
empty entry, or one with any other key and no launch field, is still reported.

## Global `mcp` object

Quoted (2026-12-26):

> - **`mcp.allowed`** (array of strings): A list of MCP server names to allow. If
>   this is set, only servers from this list (matching the keys in the
>   `mcpServers` object) will be connected to.
> - **`mcp.excluded`** (array of strings): A list of MCP server names to exclude.
>   Servers in this list will not be connected to.

A server in `mcp.excluded`, or missing from a set `mcp.allowed`, gets no launch,
alias, or missing-command finding. Secret checks still run on it. Only the lists
in the same file are applied; user and project layers are not merged.
`mcp.serverCommand` is not read. Neither is `~/.gemini/mcp-server-enablement.json`,
where `gemini mcp disable` stores its state, so a server switched off that way is
still checked.

## Env interpolation (read 2026-09-02)

Quoted:

> `env` (object): Environment variables for the server process. Values can
> reference environment variables using `$VAR_NAME` or `${VAR_NAME}` syntax
> (all platforms), or `%VAR_NAME%` (Windows only).

`%VAR_NAME%` is therefore interpolation, not a literal, and `mcp.literal-env`
must not fire on it. Before 2026-09-02 the interpolation regex did not know
the Windows form and reported `"GITHUB_TOKEN": "%GITHUB_TOKEN%"` as a literal
secret at severity warning.

## Underscore in server aliases

Quoted warning (read 2026-08-31):

> Do not use underscores (`_`) in your MCP server names (for example, use
> `my-server` rather than `my_server`). The policy parser splits Fully Qualified
> Names (`mcp_server_tool`) on the _first_ underscore following the `mcp_`
> prefix. If your server name contains an underscore, the parser will
> misinterpret the server identity, which can cause wildcard rules and security
> policies to fail silently.

`gemini.mcp.underscore-alias` is a vendor-recommendation **warning** when the
alias contains `_`. It is not a load failure.

## Not a project path

The page also describes environment sanitization (host `*TOKEN*` / `*SECRET*` redacted
unless listed in `env`) and an example that mentions `mcp_config.json` for
“standard MCP clients or remote skills.” That is not a Gemini CLI project
discovery path. Project config remains `.gemini/settings.json`.

A literal `oauth.clientSecret` is not checked by `mcp.literal-credential`.

## Staleness risk: HIGH
