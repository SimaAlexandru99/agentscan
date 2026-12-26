# Hook events

**Source:** https://code.claude.com/docs/en/hooks
**Read:** 2026-12-26 (`Interrupt` added; handler types, required fields and command fields unchanged)
**Depends on it:** `claude.hook.unknown-event`, `claude.hook.unknown-handler-type`,
`claude.hook.command-without-command`, `claude.hook.http-without-url`,
`claude.hook.mcp-tool-without-server-or-tool`, `claude.hook.prompt-without-prompt`,
`claude.hook.incompatible-handler`
(`src/facts/hook-schema.ts`, `src/discover/hooks.ts`, `src/checks/hooks.ts`)

## The complete set — 35 names

```
SessionStart          Setup                 UserPromptSubmit
UserPromptExpansion   PreSkillShellCommand  PreToolUse
PermissionRequest
PermissionDenied      PostToolUse           PostToolUseFailure
PostToolBatch         Notification          MessageDisplay
SubagentStart         SubagentStop          TaskCreated
TaskCompleted         Stop                  StopFailure
TeammateIdle          InstructionsLoaded    ConfigChange
CwdChanged            DirectoryAdded        FileChanged
WorktreeCreate        WorktreeRemove        PreCompact
PostCompact           Elicitation           ElicitationResult
SessionEnd            PreModelSwitch        PostModelSwitch
Interrupt
```

Cadence, per the docs: once per session (`SessionStart`, `SessionEnd`), once per
turn (`UserPromptSubmit`, `Stop`, `StopFailure`, `Interrupt`), and per tool
call inside the agentic loop (`PreToolUse`, `PostToolUse`). The rest fire on
specific conditions — config changes, compaction, subagents, MCP interactions.

## Handler schema (2026-08-31)

Quoted common field: `type` is **required** and is `"command"`, `"http"`,
`"mcp_tool"`, `"prompt"`, or `"agent"`. Do **not** infer `type` from the
presence of `command` or `url`. Omitting `type`, or using any other value, is
`claude.hook.unknown-handler-type`.

Quoted command field: when `type` is `"command"`, `command` is required
(`claude.hook.command-without-command`).

Command hooks also accept optional `args` (read 2026-09-02): "When present,
`command` is resolved as an executable and spawned directly with `args` as the
argument vector, with no shell involved." The scanner already walks
`[command, ...args]` for the script operand, so
`{ "command": "node", "args": ["${CLAUDE_PLUGIN_ROOT}/scripts/format.js"] }`
path-checks the script in a plugin and `command: "node"` alone is never a path.

Exec form (read 2026-12-01): "A command hook runs as exec form when `args` is
set, and shell form when `args` is omitted." The page's own
`PreSkillShellCommand` example sets `"args": []`. agentscan treats any `args`
array, including an empty one, as exec form: `command` is one executable path
and is never shell-split, so `/opt/my tools/run.sh` with `args: []` is checked
as one path.

Other command fields, none of which changes whether the hook can run, so none is
a finding: `async`, `asyncRewake`, `shell` (`"bash"` or `"powershell"`, ignored
when `args` is set), and `onFailure` (`"continue"` or `"block"`, Claude Code
v2.1.295+). Common field `if` holds one permission rule and is "Only evaluated
on PreToolUse, PostToolUse, PostToolUseFailure, PermissionRequest,
PermissionDenied, and PreSkillShellCommand. On other events, a hook with `if`
set doesn't run." agentscan does not check `if` yet.

`PreSkillShellCommand` (quoted): "Runs before an injected command, a shell
command that runs while a skill or a command such as /security-review loads.
[...] Requires Claude Code v2.1.332 or later." Its matcher is the tool that runs
the command: `Bash` or `PowerShell`.

`Interrupt` (quoted, 2026-12-26): "Runs when an interrupt ends Claude's turn in
the main conversation, such as when you press Esc. [...] Requires Claude Code
v2.1.335 or later." The scanner accepts it with `command`, `http` and `mcp_tool`
handlers; `prompt` and `agent` are `claude.hook.incompatible-handler`.

Quoted HTTP field: when `type` is `"http"`, `url` is required
(`claude.hook.http-without-url`).

Quoted MCP tool fields: `server` and `tool` are required. Do not accept
`name` / `toolName` as substitutes.

Quoted prompt and agent fields: `prompt` is required.

Official examples nest matcher groups: `{ "matcher": "...", "hooks": [ ... ] }`.
The page does not document a flat handler array. Flat arrays are
`claude.hook.invalid-group`.

## Event / handler compatibility

The event names below are bullet lists on the page. Quoted (2026-12-26):

> Events that support all five hook types (`command`, `http`, `mcp_tool`,
> `prompt`, and `agent`): PermissionDenied, PostToolBatch,
> PostToolUse, PostToolUseFailure, PreToolUse, Stop, SubagentStop,
> TaskCompleted, TaskCreated, TeammateIdle, UserPromptExpansion,
> UserPromptSubmit.

> `PermissionRequest` supports `command`, `http`, `mcp_tool`, and `prompt` hooks.
> If you configure an agent hook on this event, Claude
> Code skips it and the permission flow proceeds unchanged.

> Events that support `command`, `http`, and `mcp_tool` hooks but not `prompt`
> or `agent`: ConfigChange, CwdChanged, DirectoryAdded, Elicitation,
> ElicitationResult, FileChanged, InstructionsLoaded, Interrupt, MessageDisplay,
> Notification, PostCompact, PostModelSwitch, PreCompact, PreModelSwitch,
> PreSkillShellCommand, SessionEnd, StopFailure, SubagentStart, WorktreeCreate,
> WorktreeRemove.

> `Setup` and `SessionStart` support fewer hook types: `Setup`: only `command`
> hooks. `SessionStart`: only `command` and `mcp_tool` hooks.

Until 2026-11-14 the page put `Setup` with `SessionStart` (`command` and
`mcp_tool`). An `mcp_tool` hook on `Setup` is now `claude.hook.incompatible-handler`.

## Why this file exists

This list was originally nine names, inferred from what appeared in real
projects. It reported `PostToolBatch` — a documented event — as a dead hook at
**severity error** on a real project, and would have done the same for `Setup`,
`PostToolUseFailure`, `StopFailure`, `SubagentStart`, `FileChanged`,
`ConfigChange` and sixteen others.

## Reviewed and rejected

- **`TaskCreate`** — appears on the page as "`TaskCreated` | When a task is being
  created via `TaskCreate`". It is a tool name; the event is `TaskCreated`.
  Recorded in `scripts/hook-event-candidates.ts` so it is not re-adjudicated.
- **`TaskUpdate`** — mentioned as the tool that can trigger `TaskCompleted`.
  Not an event. Recorded in `scripts/hook-event-candidates.ts`.
- **`Bash`**, **`Esc`** — a tool name and a key name that sit alone in the first
  cell of a table row, where one-word events such as `Interrupt` also sit.
  Recorded in the same file.

## Staleness risk: HIGH

This is the single most likely thing here to go out of date, and the failure
mode is a false error on a working hook. Upstream adds events without notice.

- Escape hatch for users: `ignoreRules: ["claude.hook.unknown-event"]`
- Correct response to a report of a false positive: re-read the source above and
  update the set, not tell the user to ignore the rule.
- `bun run spec:check` diffs this set against the live page. Run it at release
  time; it makes network calls and must never be wired into `check`.
