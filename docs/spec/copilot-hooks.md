# Copilot CLI hooks

**Source:** https://docs.github.com/en/copilot/reference/hooks-reference
**Read:** 2026-12-01 (re-read after a page change; no captured fact changed). Earlier: 2026-11-14
**Re-read:** 2026-09-07
**Depends on it:** `copilot.hook.*`, `.github/hooks` `version: 1` detection,
inline settings hooks (`src/facts/hook-schema.ts`, `src/discover/hooks.ts`)

This is **not** the legacy Local VS Code hooks page. Local files omit
`version` and are command-only with eight PascalCase events; see
[vscode-hooks.md](vscode-hooks.md). Applying those command-only assumptions
to a `version: 1` file is a false positive.

**Re-read:** 2026-11-12. The VS Code customization guide creates new Copilot
harness hooks as `.github/hooks/*.json` with `"version": 1` and camelCase
events (`preToolUse`). That is this profile. `version === 1` stays the
classifier. camelCase without `version: 1` stays Local and can emit
`vscode.hook.unknown-event`.

## Detection

Quoted:

> Hook configuration files use JSON format with version `1`.

A `.github/hooks/*.json` (or `~/.copilot/hooks/*.json` under `--global`)
document is Copilot CLI **only** when `version` is the number `1`.
camelCase event names without `version: 1` stay native VS Code and fire
`vscode.hook.unknown-event`.

## Project, user, and policy locations

Quoted (Copilot CLI sources, combined; same event from every source runs):

- Policy: `/etc/github-copilot/policy.d/*.json` (Linux/macOS) or
  `C:\ProgramData\GitHub\Copilot\policy.d\*.json` (Windows). Also a Windows
  Registry source: values under `HKLM\Software\Policies\GitHub\Copilot`
  (added 2026-11-14). Unread — machine-wide admin files, not project config.
- User: `~/.copilot/hooks/*.json` (or `$COPILOT_HOME/hooks/`). Changed
  2026-11-14: the page lists this directory as an unconditional source; the
  former "Scanned only under `--global`" gating is not on the page.
  VS Code also lists this directory as its user location;
  files without `version: 1` are parsed as native VS Code.
- Project: `.github/hooks/*.json`.
- Inline `hooks` in `.github/copilot/settings.json` and
  `.github/copilot/settings.local.json` (project, always scanned) and
  `~/.copilot/settings.json` (user). Changed 2026-11-14: the page names
  neither `$COPILOT_HOME/settings.json` nor a `--global` condition for this
  file; it says the CLI "no longer reads `~/.copilot/config.json` for hooks."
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

Quoted (cloud agent, 2026-11-14): "Hook configuration is loaded from
`.github/hooks/*.json` files in the cloned repository." Quoted: "Cloud agent
does not load `settings.json`."

## Command handlers

Quoted fields: one of `bash`, `powershell`, or `command` is required
**"unless `exec` is specified"**. `command` is the cross-platform fallback.
`cwd`, `env`, `timeoutSec` (default 30), and `timeout` (alias; `timeoutSec`
wins) are optional. `type` may be omitted and defaults to command.
Quoted (2026-11-14, `timeout` row): "Used only when `timeoutSec` is absent;
`timeoutSec` takes precedence when both are present." Unchanged in meaning.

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

OPEN (2026-12-01): the live page puts the "Runtime names [...] are accepted"
row in the table for hooks "in a custom agent's frontmatter [...] only while
that agent is selected", which also allows `type: "http"` there. agentscan still
parses `.github/agents/*.md` frontmatter hooks as `vscode-native` (plan 051), so
camelCase events and `http` handlers in a Copilot agent file are reported. Left
for an owner decision because the same files are VS Code custom agents.

CHANGED-MEANING (2026-11-14, Event names row, Behavior Details table): new
quote "Runtime names such as postToolUse and aliases such as PostToolUse are
accepted." The row does not restrict aliases to `version: 1` files. The
`version: 1` limit for the Copilot-only aliases below is still spec-side and
not stated on this page.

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

These live in `COPILOT_PASCAL_ALIASES` and are accepted **only** on
`version: 1` documents; on a native VS Code file `SessionEnd` is still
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
> documented spelling. This is a heuristic: the page does not list it, and the
> payload's `hook_event_name` uses the PascalCase form.
