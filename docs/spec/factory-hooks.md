# Factory Droid hooks

**Source:** https://docs.factory.com/harness/hooks (same text at https://docs.factory.com/cli/configuration/hooks-guide)
**Read:** 2026-12-26. Earlier: 2026-12-01, 2026-11-14
**Depends on it:** `factory.hook.*`

Quoted:

> Droid reads hooks from these levels, highest precedence first:

Levels (table): Org (managed settings); Runtime (the `--settings` file); Folder (each `.factory/` between the working directory and the git root, nearer first); Project (`.factory/` at the git root); User (`~/.factory/`). Quoted: "Matcher groups for the same event are concatenated across the levels and files whose hooks run".

Within one settings directory, highest precedence first: `settings.local.json` ("Under its hooks key"), `hooks.json` "or legacy hooks/hooks.json while hooks.json is absent" ("Keyed directly by event name. The next save of a hook command writes `hooks.json` and archives the legacy file as `hooks/hooks.migrated.json`."), then `settings.json` ("Under its hooks key"). Quoted:

> Within one settings directory, an event defined in hooks.json replaces the same event in that directory's settings.json. An explicit empty list in hooks.json, such as "Stop": [], clears that event's entries from the same directory's settings.json.

Until 2026-11-14 the page said `settings.json` was read only when `hooks.json` was absent. agentscan now reads all three files and drops a `settings.json` event that `hooks.json` defines.

Standalone `hooks.json` is keyed directly by event name, with no top-level `hooks` wrapper. In `settings.json` and `settings.local.json` the same event map sits under a top-level `hooks` key.

Handler fields (table):

| Field | Required | Behavior |
| :---- | :------- | :------------------------ |
| `matcher` | No | "Selects when the group runs." |
| `commandRegex` | No | On `PreToolUse` and `PostToolUse`, a regular expression tested against the shell command of an Execute call. |
| `hooks` | Yes | Array of hook commands for the matcher group. |
| `type` | Yes | Currently only `"command"` is supported. |
| `command` | Yes | Shell command executed with JSON hook input on stdin. |
| `args`, `shell` | No | "Plugin hook files only." |
| `timeout` | No | "Whole seconds from 1 to 2147483. Defaults to 60." |
| `preserveRiskLevel` | No | `PreToolUse` only. |
| `onFailure` | No | `"continue"` (default) or `"block"`. |

> Use absolute paths in hook commands. Hooks execute from Droid's current working directory, not necessarily the repository root. `FACTORY_PROJECT_DIR` defaults to that same directory; it does not locate the repository root.

So agentscan does not resolve `FACTORY_PROJECT_DIR` to the project root, and a script path built on it is not checked for existence. The page gives `DROID_PROJECT_DIR` and `CLAUDE_PROJECT_DIR` the same value; the first is not checked either, and the second is still resolved to the project directory, as in a Claude hook.

On Windows, quoted:

> cmd.exe expands `%NAME%`, not `$NAME`. Write `%FACTORY_PROJECT_DIR%`; `$FACTORY_PROJECT_DIR` reaches cmd.exe as literal text.

A script path that starts with a `%NAME%` variable is unresolved, so `factory.hook.missing-script` does not fire on it. The scanner does not report the `$NAME` form on Windows.

## Validation

Table on the page, input and result:

| Input | Result (quoted) | agentscan |
| :---- | :-------------- | :-------- |
| "JSONC comments or a UTF-8 byte order mark" | "Accepted." | accepted in `hooks.json`, legacy `hooks/hooks.json`, `settings.json` and `settings.local.json`. `.factory/mcp.json` is still read as strict JSON |
| "JSON syntax error" | "The file's hooks do not load, and the error is reported with its line and column." | `config.unreadable` |
| Unsupported hook type | "Entry ignored and reported" | `factory.hook.unknown-handler-type` |
| Unknown event key | "Ignored and reported with the list of supported events." | `factory.hook.unknown-event` |
| "`args` outside a plugin hook file" | "The hook command is ignored and reported" | not checked |
| Invalid `timeout`, `preserveRiskLevel`, `onFailure`, `matcher` or `commandRegex` | default used, or the group is ignored | not checked |

Events (table, `Event` column): `PreToolUse`, `PostToolUse`, `UserPromptSubmit`, `Notification`, `Stop`, `SubagentStop`, `PreCompact`, `SessionStart`, `SessionEnd`.

Tool matchers: `Execute`, `Read`, `Edit`, `Create`, `ApplyPatch`, `LS`, `Glob`, `Grep`, `Task`, `FetchUrl`, `WebSearch`. For MCP tools the page now says the opposite of the 2026-12-01 text. Quoted:

> Use the exact name `mcp__<server>__<tool>` for one MCP tool. A regular expression is tested against the Droid name of an MCP tool, `<server>___<tool>`, so `mcp__.*` does not select MCP tools by their Claude Code names; use `<server>___.*` to select every tool from one server.

No check reads matcher values.

Exit codes: `0` success; `2` blocking or corrective feedback (`PreToolUse` blocks the tool call); other non-zero is non-blocking unless the hook sets `onFailure: "block"`.

Blocking JSON on `PreToolUse`: `hookSpecificOutput.permissionDecision` with `allow`, `deny` or `ask`.

Quoted: "`hooksDisabled: true` turns hooks off without deleting them; which hooks it stops depends on the level that sets it, as the list below describes. Set it at the top level of a hooks.json file, or inside the hooks key of settings.json, settings.local.json, a --settings file, or org-managed settings." A boolean `hooksDisabled` (and `showHookOutput`, named beside it as a hook-file setting) inside a hooks map is a setting, not an event, so it is neither `factory.hook.unknown-event` nor `config.unreadable`.

Levels, quoted: "For user, project, and plugin hooks, the highest-precedence level that sets `hooksDisabled` decides: a `--settings` file, then folder, project, and user settings." agentscan takes the nearest `.factory/` directory that sets a boolean, then the farther ones, then `~/.factory/` under `--global`. Within one directory it uses the page's file order, "highest precedence first": `settings.local.json`, `hooks.json` (or the legacy file while `hooks.json` is absent), `settings.json`. When the value is `true`, Factory hooks get no hook findings. A `--settings` file and org-managed settings are not read.

## Comparison with Claude Code settings hooks

The repo's capture of the Claude shape is `docs/spec/hook-sources.md` (the `hooks` object "is the same shape as the one in a settings file"). That capture was not re-fetched from Claude's own docs here.

- Same nesting: event name, then matcher groups (`matcher` plus `hooks` array), then handlers with `type: "command"`, `command`, `timeout`. The settings-embedded Factory form (top-level `hooks` key in `settings.json`) matches the Claude settings shape field for field.
- Different: Factory's standalone `hooks.json` has no top-level `hooks` key. A rule that expects `hooks` at the root of `.factory/hooks.json` will be wrong.
- Different: Factory adds `commandRegex`. Factory's `timeout` is in seconds with a default of 60.
- Factory's documented handler fields for user and project files are `type`, `command`, `timeout`, `preserveRiskLevel` and `onFailure`. `args` and `shell` are for plugin hook files only.

## Files

| Scope | Path | Opened by agentscan |
|-------|------|------------------------------|
| User | `~/.factory/hooks.json` | `--global` only |
| User (settings form) | `~/.factory/settings.json`, top-level `hooks` key | `--global` only |
| Project | `.factory/hooks.json` | yes |
| Project (settings form) | `.factory/settings.json`, top-level `hooks` key | yes |
| User and project (local) | `settings.local.json`, top-level `hooks` key | yes (user under `--global`) |
| Legacy | `.factory/hooks/hooks.json` | yes, read as legacy |

## Unverified

- The user directory's legacy `hooks/hooks.json`: agentscan reads the legacy file for projects only, as before.

## Staleness risk: HIGH
