# Devin CLI hooks

**Source:** https://docs.devin.ai/cli/extensibility/hooks/overview
**Read:** 2026-12-26
**Depends on it:** `devin.hook.*`

Re-read 2026-12-26: `PreCompact` and `SessionTitle` were added to the event
table. File locations and the `hooks.v1.json` root shape still match. Devin
Local's page
(https://docs.devin.ai/desktop/devin-local/customizations) links here for its
hook events.

This is not the legacy Cascade snake_case file. That contract stays
[windsurf-hooks.md](windsurf-hooks.md). `.claude/settings.json` and
`~/.claude.json` stay the Claude profile even though Devin also loads them.

## Files

| Scope | Path | Shape | Opened by agentscan |
|-------|------|-------|---------------------|
| Project | `.devin/hooks.v1.json` | the file **is** the hooks object | yes, walk-up |
| Project | `.devin/config.json`, `.devin/config.local.json` | `"hooks"` key | yes, walk-up |
| User | `~/.config/devin/config.json` | `"hooks"` key | `--global` only |
| Claude settings | `.claude/settings.json`, `.claude/settings.local.json` | Claude format | scanned as Claude, not twice |
| Claude user settings | `~/.claude/settings.json` | Claude format | `--global` only, as Claude |
| Claude user settings | `~/.claude.json`, `~/.claude/settings.local.json` | Claude format | hooks unread |

Windows user config is `%APPDATA%\devin\config.json`. Unread.

Quoted example (the root of `hooks.v1.json`):

```json
{
  "PreToolUse": [
    {
      "matcher": "exec",
      "hooks": [
        { "type": "command", "command": "./scripts/check-command.sh" }
      ]
    }
  ]
}
```

Groups match Claude's nested shape: optional string `matcher`, required
`hooks` array. `type` is `"command"` or `"prompt"`. `command` and `prompt`
are the fields for those types. `timeout` is seconds and has no quoted
range, so it is not checked. A command under `$DEVIN_PROJECT_DIR`, the page's
project-root variable, is not path-checked.

## Events (10 names)

`PreToolUse`, `PostToolUse`, `PermissionRequest`, `UserPromptSubmit`, `Stop`,
`PreCompact`, `PostCompaction`, `SessionStart`, `SessionTitle`, `SessionEnd`.

`PostCompaction` is not Claude's `PostCompact`, although `PreCompact` is the same
name in both. The page marks `SessionTitle` and `SessionEnd` "not fired in cloud
sessions"; that is not checked.
