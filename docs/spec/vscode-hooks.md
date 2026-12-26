# VS Code agent hooks

**Source:** https://code.visualstudio.com/docs/agents/reference/hooks-reference
**Also:** https://code.visualstudio.com/docs/agent-customization/hooks
**Read:** 2026-12-26 (eight events and command properties unchanged; Copilot aliases accepted; location quotes refreshed). Earlier: 2026-12-02

The source page is now titled "Legacy Local hooks reference". Quoted:
"For new hooks, start with Configure agent hooks, which uses the shared Copilot
runtime." Also quoted: "The Local harness is deprecated and will be removed in
February 2027." New Copilot hooks are `version: 1` camelCase files, documented
in [copilot-hooks.md](copilot-hooks.md). This profile stays command-only, with
the eight PascalCase events and their Copilot aliases. Do not delete the
PascalCase names to match the customization guide: that guide's event table is
the Copilot harness.

**Depends on it:** `vscode.hook.unknown-event`, `vscode.hook.missing-script`,
`vscode.hook.command-without-command`, `vscode.hook.unknown-handler-type`,
`vscode.hook.invalid-group`

Copilot CLI `version: 1` files that also live under `.github/hooks` are
documented in [copilot-hooks.md](copilot-hooks.md), not here.

## Project files

Quoted (guide, "Choose a hook source", automation shared with a repository):

> `.github/hooks/*.json` at the repository root

Example (no `version` field):

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "type": "command",
        "command": "npx prettier --write ."
      }
    ]
  }
}
```

Quoted: "Use an explicit `type: "command"` and at least one command property in
this format." and "The Local parser also accepts entries without type as command
hooks." An entry without `type` is a command hook, and only
a present non-`command` type is `vscode.hook.unknown-handler-type`.

Quoted: "If an override is not defined for that platform, it uses
command. Local accepts bash as a fallback for linux and osx, and powershell as a
fallback for windows." An entry with no `command` but a `bash` or `powershell`
string is therefore not `vscode.hook.command-without-command`. The fallback for
this host's OS family is path-checked; the other family's is not. This is a
flat array of handlers, not Claude's matcher-group wrapper. The Local reference
also says it "accepts nested Claude command groups but ignores matcher values"
(Claude-format settings files are read from `.claude/settings.json`, gated by
`chat.useClaudeHooks` on the Local harness).

The guide also lists custom-agent frontmatter `hooks` in
`.github/agents/*.agent.md` (see [vscode-agents.md](vscode-agents.md)) and agent
plugins. In-tree Claude plugins
(`.claude-plugin/plugin.json`) stay Claude. VS Code marketplace plugin
install directories are unread (path changes; not a project file).

Command properties: `cwd`, `env`, `timeout`, and OS-specific overrides
(`windows` / `linux` / `osx`). Official docs select the OS-specific command
from the extension host platform. Quoted: "It accepts `timeoutSec`
when `timeout` is absent. Do not specify both timeout aliases when migrating;
the Copilot runtime gives them the opposite precedence."

A launch whose `windows` / `linux` / `osx` platform does not match
`process.platform` is still inventoried, but `scriptExists` stays unset and
`vscode.hook.missing-script` is not emitted.

Unresolved interpolations, drive-relative `C:foo`, Windows drive/UNC values
on Linux or macOS, and POSIX absolute paths on Windows skip the existence
check rather than inventing a folder under the project.

## Events (eight)

`SessionStart`, `UserPromptSubmit`, `PreToolUse`, `PostToolUse`, `PreCompact`,
`SubagentStart`, `SubagentStop`, `Stop`.

Do not validate these files against the Claude event set.

Quoted: "Local accepts PascalCase and Copilot event aliases in hook files; a
numeric version does not select a different Local payload schema." The guide
repeats it: "The Local parser accepts PascalCase and Copilot event aliases,
command aliases, and nested Claude command groups."

Decided 2026-12-26: in a file without `version: 1`, the camelCase Copilot names
that have a Local counterpart are accepted: `sessionStart`,
`userPromptSubmitted`, `preToolUse`, `postToolUse`, `preCompact`,
`subagentStart`, `subagentStop`, `agentStop` (`VSCODE_LOCAL_HOOK_EVENTS`). The
page does not list the aliases; that they are these names is an inference from
the Copilot mapping in [copilot-hooks.md](copilot-hooks.md). A Copilot-only event
such as `errorOccurred` has no Local counterpart and stays
`vscode.hook.unknown-event`. agentscan does not suggest adding `version: 1`,
which the Copilot harness needs.

This scanner keys Copilot files on `version: 1`, the marker the Copilot reference
documents. Neither VS Code page still describes how it tells the formats apart.

## Other locations

Quoted (guide, "Existing Local hooks"):

> Local discovers repository and user hook files, configured
> `chat.hookFilesLocations`, and agent or plugin hooks. Claude settings files
> require `chat.useClaudeHooks`.

`.claude/settings.json` and `.claude/settings.local.json` are read with the
Claude profile. `.github/agents/*.md` frontmatter `hooks:` accepts VS Code and
Copilot forms ([vscode-agents.md](vscode-agents.md)). `chat.hookFilesLocations`
and the `chat.useHooks` switch live in VS Code settings, which are unread. Plugin
`hooks.json` is unread — the page does not say where a VS Code plugin root sits
inside a repository.

## User location

Quoted (guide): "User hook files in `~/.copilot/hooks/`, or
`$COPILOT_HOME/hooks/` when `COPILOT_HOME` is set." Scanned only under
`--global`. Files there with `version: 1` are Copilot CLI; files without it stay
native VS Code. `~/.claude/settings.json` is Claude user settings, opened only
under `--global`.

No source shadows another. Quoted (guide; replaces an earlier claim that
workspace hooks take precedence):

> Applicable hooks from multiple sources run together. A new repository hook does
> not replace a user or plugin hook for the same event.

## Staleness risk: HIGH
