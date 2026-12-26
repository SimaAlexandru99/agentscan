# Copilot CLI hooks

**Source:** https://docs.github.com/en/copilot/reference/hooks-reference
**Read:** 2026-12-26 (events, aliases and handlers unchanged; agent-scoped hooks and `disableAllHooks` acted on). Earlier: 2026-12-01
**Depends on it:** `copilot.hook.*`, `.github/hooks` `version: 1` detection,
inline settings hooks (`src/facts/hook-schema.ts`, `src/discover/hooks.ts`)

This is **not** the legacy Local VS Code hooks page. Local files omit
`version` and are command-only with eight events; see
[vscode-hooks.md](vscode-hooks.md). Applying those command-only assumptions
to a `version: 1` file is a false positive.

The VS Code customization guide creates new Copilot harness hooks as
`.github/hooks/*.json` with `"version": 1` and camelCase events (`preToolUse`).
That is this profile. `version === 1` stays the classifier.

## Detection

Quoted:

> Hook configuration files use JSON format with version `1`.

A `.github/hooks/*.json` (or `~/.copilot/hooks/*.json` under `--global`)
document is Copilot CLI **only** when `version` is the number `1`.
Without it the file is native VS Code, where the camelCase names that have a
Local counterpart are accepted and the Copilot-only names are
`vscode.hook.unknown-event` ([vscode-hooks.md](vscode-hooks.md)).

## Project, user, and policy locations

Quoted (Copilot CLI sources, combined; same event from every source runs):

- Policy: `/etc/github-copilot/policy.d/*.json` (Linux/macOS) or
  `C:\ProgramData\GitHub\Copilot\policy.d\*.json` (Windows). Also a Windows
  Registry source: values under `HKLM\Software\Policies\GitHub\Copilot`.
  Unread — machine-wide admin files, not project config.
- User: `~/.copilot/hooks/*.json` (or `$COPILOT_HOME/hooks/`). Opened by
  agentscan only under `--global`; Copilot itself always reads it.
  VS Code also lists this directory as its user location;
  files without `version: 1` are parsed as native VS Code.
- Project: `.github/hooks/*.json`.
- Inline `hooks` in `.github/copilot/settings.json` and
  `.github/copilot/settings.local.json` (project, always scanned) and
  `~/.copilot/settings.json` (user, or `$COPILOT_HOME/settings.json`; `--global`
  only). Quoted: the CLI "no longer reads `~/.copilot/config.json` for hooks."
  Source `copilot-settings`. Always `copilot-cli` —
  these files are Copilot CLI settings, so they do not need `version: 1`.
  Quoted (CLI config-dir reference): the `hooks` key "Uses the same schema
  as `.github/hooks/*.json` files." Quoted (hooks-reference): "When the
  same event appears in multiple sources, all hook entries from all sources
  are run."
- Cross-tool `.claude/settings.json` and `.claude/settings.local.json` are
  quoted on the Copilot hooks reference ("files in the repository are also
  read"). agentscan still *lints* them as Claude: required nested groups and
  required `type`. Copilot-only event names in that file stay
  `claude.hook.unknown-event` — the page does not list Copilot-only events
  as valid keys inside the Claude document. Parsing them as Copilot would
  apply the wrong contract (optional `type`, flat arrays) to Claude's
  required nested groups.
- Plugin `hooks.json`. Unread.

Quoted (cloud agent): "Hook configuration is loaded from
`.github/hooks/*.json` files in the cloned repository." Quoted: "Cloud agent
does not load `settings.json`."

## Switched-off hooks (`disableAllHooks`)

Quoted:

> Set `disableAllHooks` to `true` at the top level to skip every hook in the file
> without deleting it.

> Inside a single `.github/hooks/*.json` file — only the hooks declared in that
> file are skipped.

> At the top level of repository `settings.json` — Copilot CLI only. Every hook
> from every source (repository files, user files, plugins, and inline hook
> blocks) is skipped for sessions in that repository.

Honoured since 2026-12-26: such hooks are still inventoried but get no
`copilot.hook.*` findings, shape and event names included (`effective: false`).

- In a `version: 1` hook file: that file only, never its neighbour.
- In settings: `.github/copilot/settings.local.json`, then
  `.github/copilot/settings.json`, then `~/.copilot/settings.json` (`--global`).
  The first file that sets the key decides (CLI config-dir reference:
  "Repository takes precedence"), so a project `false` beats a user `true`.

Not covered: a hook file without `version: 1`, agent frontmatter hooks reported
under `vscode.hook.*`, and `disableAllHooks` in `.claude/settings.json`, which the
CLI config-dir reference lists in the "shared cross-tool subset" it reads.
agentscan applies that one to Claude hooks only.

## Command handlers

Quoted fields: one of `bash`, `powershell`, or `command` is required
**"unless `exec` is specified"**. `command` is the cross-platform fallback.
`cwd`, `env`, `timeoutSec` (default 30), and `timeout` (alias; `timeoutSec`
wins) are optional. `type` may be omitted and defaults to command.
Quoted (`timeout` row): "Used only when `timeoutSec` is absent;
`timeoutSec` takes precedence when both are present."

### `exec` form (read 2026-11-14)

Quoted:

> In Copilot CLI, you can use `exec` and `args` to run an executable directly
> instead of using a shell

> `exec` | string | Instead of `bash`, `powershell`, and `command` | Executable
> name or path. Runs the executable directly without a shell. Only supported
> in Copilot CLI.

> `args` | array of strings | No | Arguments passed directly to `exec`. Only
> supported in Copilot CLI.

> Do not combine exec with bash, powershell, or command. Arguments are passed
> directly to the executable without shell interpretation.

A handler with `exec` and none of `bash` / `powershell` / `command` is
complete. `copilot.hook.command-without-command` fires only when all four are
absent. `exec` is path-checked like any other launch (`./scripts/gone.sh`
missing is `copilot.hook.missing-script`; a bare executable name is not
resolved). Before 2026-09-02 the check ignored `exec` and reported a valid
exec-form hook at severity error.

On POSIX the scanner path-checks `bash`, then `command`; a `powershell`-only
entry is inventoried and not existence-checked. On Windows the reverse.
`exec` is platform-neutral and is checked on every host.

## Other handler types

- `type: "http"` requires `url`.
- `type: "prompt"` requires `prompt` and is only supported on `sessionStart`
  (or PascalCase `SessionStart`).

## Events

camelCase names map onto the VS Code set where the docs say they are
compatible:

| Copilot | VS Code |
|---------|---------|
| `sessionStart` | `SessionStart` |
| `userPromptSubmitted` | `UserPromptSubmit` |
| `preToolUse` | `PreToolUse` |
| `postToolUse` | `PostToolUse` |
| `preCompact` | `PreCompact` |
| `subagentStart` | `SubagentStart` |
| `subagentStop` | `SubagentStop` |
| `agentStop` | `Stop` |

Copilot-only (never valid on a native VS Code file): `sessionEnd`,
`errorOccurred`, `notification`, `permissionRequest`,
`postToolUseFailure`, `userPromptTransformed`.

PascalCase VS Code names are also accepted in a `version: 1` file (quoted:
"VS Code compatible format — Configure the event name in PascalCase (for
example, `SessionStart`)").

### Agent-scoped hooks

Quoted (Copilot CLI only):

> Declare a `hooks` event map in a custom agent's frontmatter to run command or
> HTTP hooks only while that agent is selected.

> Runtime names such as `postToolUse` and aliases such as `PostToolUse` are
> accepted.

> `command` is the fallback. `windows`, `linux`, and `osx` override it per
> platform. Paths resolve from the repository root.

Decided 2026-12-26 (was OPEN): the same `.github/agents/*.md` files are VS Code
custom agents, so their frontmatter hooks are checked against the union of VS
Code and Copilot events, with `command` and `http` handlers. An event only
Copilot documents, an `http` handler and an `exec` entry report under
`copilot.hook.*`; the rest under `vscode.hook.*`. See
[vscode-agents.md](vscode-agents.md). A script found beside the agent file is
also accepted, although the page resolves from the repository root only.

### PascalCase spellings of Copilot-only events (read 2026-11-14)

The payload reference documents these Copilot-only events with a PascalCase
configuration name as well, in the same `camelCase` / `PascalCase` headers it
uses for the VS Code-shared events:

| Copilot | PascalCase alias | Where |
|---------|------------------|-------|
| `sessionEnd` | `SessionEnd` | heading "`sessionEnd` / `SessionEnd`" |
| `postToolUseFailure` | `PostToolUseFailure` | heading "`postToolUseFailure` / `PostToolUseFailure`" |
| `errorOccurred` | `ErrorOccurred` | heading "`errorOccurred` / `ErrorOccurred`" |
| `permissionRequest` | `PermissionRequest` | note "Claude-format matchers (PascalCase `PermissionRequest`)" |

These live in `COPILOT_PASCAL_ALIASES` and are accepted on `version: 1`
documents, settings hooks and agent frontmatter; on a native VS Code hook file `SessionEnd` is still
`vscode.hook.unknown-event`. Before 2026-09-02 all four fired
`copilot.hook.unknown-event` at severity error.

Not added: `Notification`. The `notification` section shows
`hook_event_name: "Notification"` in its input payload but has no
`notification` / `Notification` heading, and `userPromptTransformed` and
`subagentStart` have no PascalCase heading either. Re-read before adding any
of them.

## Staleness risk: HIGH

> **Severity note (2026-11-13):** a PascalCase key whose camelCase form is a
> documented event, but which is not itself one of the documented PascalCase
> aliases (for example `Notification`), is reported at `warning` with the
> documented spelling. In agent frontmatter it is `vscode.hook.unknown-event`.
> This is a heuristic: the page does not list it, and the
> payload's `hook_event_name` uses the PascalCase form.
