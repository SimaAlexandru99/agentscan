# OpenCode MCP (V1 and V2)

**Source:** https://opencode.ai/docs/mcp-servers/ (V2; moved from
https://opencode.ai/v2/docs/mcp-servers, 2026-12-26)
**Also:** https://opencode.ai/v1/docs/mcp-servers/ (V1; moved from `/docs/mcp-servers/`, which now serves V2)
**Read:** 2026-12-26 (no captured fact changed)
**Depends on it:** `opencode.mcp.no-launch`, `opencode.mcp.missing-type`,
`opencode.mcp.local-without-command`, `opencode.mcp.remote-without-url`,
`opencode.mcp.invalid-launch-for-type`, `opencode.mcp.command-not-array`

## Project files

Official examples use `opencode.jsonc` (JSONC). Also accepted: `opencode.json`.

## V2 discriminant

V2 groups servers under `mcp.servers`. Quoted:

> V2 does not place server names directly under `mcp`.

V2 local: `type` must be `"local"`; `command` is a required **argv array**.
Quoted field table: `command` — "Executable followed by its arguments."
Official examples are arrays: `["npx", "-y", "example-mcp-server"]`.
A nonempty string `command` is still `opencode.mcp.command-not-array`, not a
valid launch.

V2 remote: `type` must be `"remote"`; `url` is required.
A V2 entry with no type, an unknown type, a local without command, a remote
without url, or a launch field that contradicts the declared type is a hard
error. Missing type is `opencode.mcp.missing-type`, not a generic no-launch.

## V1 (still documented)

V1 places named servers directly under `mcp`, with `type: "local"` + `command`
array, or `type: "remote"` + `url`, and an `enabled` flag (not V2 `disabled`).

V1 page: `enabled` — "Enable or disable the MCP server on startup." V2 page: "Use
`disabled`, not an `enabled` field, to keep one configured without connecting
it". V2 `disabled` defaults to `false`.

A server with V2 `disabled: true` or V1 `enabled: false` gets no launch, type or
`mcp.command-missing` finding. Secret checks still run on it. Each switch counts
only in its own schema.

Not checked in V2: `protocol`, `pool`, `codemode`, `timeout`, `mcp.timeout`, and a
literal `oauth.client_secret`.

Never apply V1 required fields to a V2 `mcp.servers` map.

A V1 object that declares neither `command` nor `url` (including
`{ "enabled": true }`) may inherit a server defined outside this file. Do not
emit a hard launch or type error when the launch data is not locally available.

`opencode.mcp.no-launch` is the check-layer fallback if discovery produces an
OpenCode server with neither a typed defect nor V1 inherit. Empty V2 objects
are `opencode.mcp.missing-type`. Empty V1 objects inherit and must not emit
`opencode.mcp.no-launch`.

Do not apply Claude's `url`-without-`type` rule. `uses:` is not a launch field
here.

## Staleness risk: HIGH
