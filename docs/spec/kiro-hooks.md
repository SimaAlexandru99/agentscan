# Kiro hooks

**Source:** https://kiro.dev/docs/hooks/
**Also:** https://kiro.dev/docs/ide/whats-new-v1/hooks/
**Also:** https://kiro.dev/docs/hooks/types/ (updated December 22, 2026)
**Read:** 2026-12-26 (the three pages above). Earlier: 2026-12-01, 2026-11-14.
https://kiro.dev/docs/cli/v3/hooks-migration/ was last read 2026-11-14.
The types page's availability table lists Pre Task Execution and Post Task
Execution without a JSON token; the IDE 1.0 trigger table quotes `PreTaskExec`
and `PostTaskExec`.
**Depends on it:** `kiro.hook.unknown-event`, `kiro.hook.missing-script`,
`kiro.hook.command-without-command`, `kiro.hook.prompt-without-prompt`,
`kiro.hook.unknown-handler-type`, `kiro.hook.invalid-group`
(`src/facts/kiro.ts`, `src/discover/kiro.ts`, `src/checks/hooks.ts`)

Do not apply Claude's event list. Overlap (`PreToolUse`, `Stop`,
`UserPromptSubmit`, `SessionStart`) is coincidental; Kiro files are
standalone JSON, not a Claude `hooks` object keyed by event name.

## Files

| Scope | Path | Opened by agentscan |
|-------|------|---------------------|
| Workspace | `.kiro/hooks/*.json` | yes |
| User | `~/.kiro/hooks/` | `--global` only |

Quoted (hooks page): each file is `.kiro/hooks/<id>.json`. Quoted (IDE 1.0
page): global hooks in `~/.kiro/hooks/`.

## Shape

Field table (condensed):

| Field | Required | Notes |
|-------|----------|-------|
| `version` | Yes | currently `"v1"` |
| `hooks` | Yes | "Array of hook definitions" |
| `hooks[].name` | Yes | "Human-readable identifier for the hook". A missing `name` is not reported |
| `hooks[].trigger` | Yes | PascalCase event |
| `hooks[].action.type` | Yes | `"command"` or `"agent"` |
| `hooks[].action.command` | Cond. | required when type is `"command"` |
| `hooks[].action.prompt` | Cond. | required when type is `"agent"` |
| `hooks[].timeout` | No | command actions, default 60; `0` disables it. Not checked |
| `hooks[].enabled` | No | "Set `false` to skip the hook without deleting it". agentscan skips such a hook |
| `hooks[].matcher`, `hooks[].confirm` | No | not checked |

The types page also documents an object `matcher` with `session_type` for
`SessionStart` and `SessionEnd`. No rule reads `matcher`, so either form passes.

Missing `version: "v1"` or a `hooks` array is `kiro.hook.invalid-group`.

## Events

Trigger table on https://kiro.dev/docs/ide/whats-new-v1/hooks/, plus
`SessionEnd`, `PreCompact` and `PostCompact` from the types page:

```
SessionStart          SessionEnd            Stop
UserPromptSubmit      PreCompact            PostCompact
PreTaskExec           PostTaskExec          PreToolUse
PostToolUse           PostFileCreate        PostFileSave
PostFileDelete
```

Legacy `agentSpawn` maps to `SessionStart`. Quoted (types page): "CLI V3 uses
`SessionStart` as the canonical trigger and accepts `AgentSpawn` and `agentSpawn`
as compatibility spellings." agentscan accepts both spellings.

New on the types page (2026-12-26), quoted:

> In a V3 session, SubagentStop runs when a subagent dispatched with invoke_sub_agent finishes a turn, before its result returns to the parent.

> In Kiro IDE 1.4.236 or later and Kiro CLI 3.4.0 or later, the PermissionRequest trigger runs after Kiro evaluates its permission policy and immediately before a tool call would prompt you.

The page also accepts the camelCase alias `permissionRequest`. agentscan accepts
all three (since 2026-12-26).

`userTriggered` has no v1 IDE equivalent and is unread. Quoted: "CLI V3
recognizes and lists Manual Hook definitions, but `/hooks` doesn't provide an
action to invoke them."

## Deliberately unread

- `.kiro/agents/*.json` and `*.md` are agents, not hooks. See
  [kiro-agents.md](kiro-agents.md).
- Legacy `.kiro.hook` files.

## Staleness risk: HIGH
