# Cursor hooks

**Source:** https://docs.grok.com/build/agents-window/hooks (moved from https://cursor.com/docs/hooks, 2026-12-26)
**Also:** https://docs.grok.com/build/agents-window/reference/third-party-hooks (moved from https://cursor.com/docs/reference/third-party-hooks, 2026-12-26)
**Read:** 2026-12-26 (21 events, fields and paths unchanged; prompt hooks and the user-hook directory corrected). Earlier: 2026-12-01
**Depends on it:** `cursor.hook.unknown-event`, `cursor.hook.missing-script`,
`cursor.hook.command-without-command`, `cursor.hook.unknown-handler-type`
(`src/facts/cursor.ts`, `src/discover/cursor.ts`, `src/checks/hooks.ts`)

The product is now documented as the Grok Build "Agents Window"; paths, event
names and `CURSOR_*` variables are unchanged, so the provider id stays `cursor`.
Quoted: "a hook written for one surface does not run on the other as-is."
`.grok/hooks` is the Terminal UI surface: [grok-hooks.md](grok-hooks.md).

## Project file

Quoted:

> Project (Project-specific): `<project-root>/.cursor/hooks.json`
> Project hooks run in any trusted workspace and are checked into version
> control with your project

Quoted priority, highest to lowest: "Enterprise → Team → Project
→ User". The Claude files are now listed only on the third-party hooks page,
still below User. This tool reads project
`.cursor/hooks.json` always, and `~/.cursor/hooks.json` under `--global`.
MDM and dashboard team hooks stay unread. Claude settings files stay on
the Claude profile ([copilot-hooks.md](copilot-hooks.md) records the same
choice for Copilot). User-file scripts resolve against `~/.cursor/`; see
[Script paths](#script-paths).

## The complete set — 21 names

Quoted, split by the three families the page names.

**Agent hooks** — "apply to Agent Chat operations":

```
sessionStart          sessionEnd            preToolUse
postToolUse           postToolUseFailure    subagentStart
subagentStop          beforeShellExecution  afterShellExecution
beforeMCPExecution    afterMCPExecution     beforeReadFile
afterFileEdit         beforeSubmitPrompt    preCompact
stop                  afterAgentResponse    afterAgentThought
```

**Tab hooks** — "apply specifically to inline Tab completions":

```
beforeTabFileRead     afterTabFileEdit
```

**App lifecycle hook** — "fires when a workspace opens and on workspace folder
changes, independent of any agent session":

```
workspaceOpen
```

camelCase, and Cursor's own vocabulary. `preToolUse` is not Claude's
`PreToolUse`; `stop` is not `Stop`. The Copilot CLI PascalCase aliasing does
**not** apply here — the page documents no PascalCase spelling.

Note `beforeMCPExecution` and `postToolUseFailure` appear in the prose list of
agent hooks, not in the "Configuration file" example. They are events.

## Document shape

Flat arrays, not Claude's nested `{ matcher, hooks: [...] }` groups. Quoted:

> The `hooks` object maps hook names to arrays of hook definitions.

```json
{
  "version": 1,
  "hooks": {
    "preToolUse": [{ "command": "./hooks/validate-tool.sh", "matcher": "Shell" }],
    "stop": [{ "command": "./audit.sh", "loop_limit": 10 }]
  }
}
```

Quoted global option: `version`, number, "required" — "Config
schema version. Must be a positive integer (use 1)." Not checked.

## Handler shape

Quoted per-script options:

| Option       | Type                     | Default          | Description                              |
| ------------ | ------------------------ | ---------------- | ---------------------------------------- |
| `command`    | `string`                 | **required**     | "Script path or command"                 |
| `type`       | `"command" \| "prompt"` | `"command"`      | "Hook execution type"                    |
| `timeout`    | `number`                 | platform default | "Execution timeout in seconds"           |
| `loop_limit` | `number \| null`        | `5`              | "Per-script loop limit for stop/subagentStop hooks." |
| `failClosed` | `boolean`                | `false`          | "When true, hook failures (crash, timeout, non-zero exit code, no output) block the action instead of allowing it through." |
| `matcher`    | `string`                 | —                | "Regex that filters when the hook runs. An empty string or \"*\" matches everything." |

`command` is marked required with no per-type exception, but the page's own
"Prompt-based hooks" example carries only `prompt`:

```json
{ "type": "prompt", "prompt": "Does this command look safe to execute? Only allow read-only operations.", "timeout": 10 }
```

Decided 2026-12-26: the worked example wins over the table. A `type: "prompt"`
entry with a non-empty `prompt` is complete and has no script to check. A prompt
entry with neither `prompt` nor `command`, and any other entry without
`command`, is `cursor.hook.command-without-command`. The page also documents an
"Optional `model` field to override the default LLM model" and `$ARGUMENTS`
substitution; neither is checked.

`type` is **optional** here, unlike Claude and Gemini: the default is
`"command"`. Only a `type` that is present and is neither `"command"` nor
`"prompt"` is `cursor.hook.unknown-handler-type`. Never emit the Claude
"required `type`" rule against this file.

`matcher` is typed `string` (it was `object` until 2026-11-14). Its shape is
deliberately not checked.

`timeout` is **seconds** here, against Gemini's milliseconds.

## Script paths

Quoted:

> Project hooks (`.cursor/hooks.json` in a repository): Run from the project root

and:

> For project hooks, use paths like `.cursor/hooks/script.sh` (relative to
> project root), not `./hooks/script.sh` (which would look for
> `<project>/hooks/script.sh`).

So a relative path in a project file resolves against the project root, and the
quoted counter-example is exactly the mistake `cursor.hook.missing-script`
catches: `./hooks/script.sh` really does resolve to `<project>/hooks/script.sh`
and really is missing when the script sits in `.cursor/hooks/`.

User hooks differ. Quoted:

> User hooks (`~/.cursor/hooks.json`): Run from `~/.cursor/`

Under `--global`, a relative path in the user file resolves against `~/.cursor/`,
never the scanned project (corrected 2026-12-26), so `./hooks/format.sh` is
`~/.cursor/hooks/format.sh`. The same holds when the scanned directory is the home
directory itself, with or without `--global`: its `.cursor/hooks.json` is the user file.

`CLAUDE_PROJECT_DIR` is an "Alias for project dir (Claude compatibility)", so in the
user file too it resolves to the scanned project, not to `~/.cursor/`.

## Deliberately unread

- `/Library/Application Support/Cursor/hooks.json`,
  `/etc/cursor/hooks.json`, `C:\ProgramData\Cursor\hooks.json` — MDM-managed,
  organization-wide. Same call as Claude managed policy.
- Team hooks synced from the web dashboard — never on disk in the repository.
- Hooks from installed plugins, which run from the plugin's install directory.

## Staleness risk: HIGH

Twenty-one event names on a page that has grown twice, and the failure mode is a
false error on a working guard hook. `bun run spec:check` diffs this set against
the live page.

- Escape hatch for users: `ignoreRules: ["cursor.hook.unknown-event"]`
- Correct response to a reported false positive: re-read the source and update
  the set, not tell the user to ignore the rule.
