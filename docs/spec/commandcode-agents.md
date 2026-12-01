# Command Code custom agents

**Source:** https://commandcode.ai/docs/agents
**Read:** 2026-12-01 (re-read after a page change; no captured fact changed). Earlier: 2026-11-14
**Depends on it:** `commandcode.agent.reserved-name`,
`commandcode.agent.invalid-permission-mode`,
`commandcode.agent.invalid-field-type`

Do not emit `claude.agent.*` on these files.

## Locations

| Source | Path |
|--------|------|
| Project | `<project>/.commandcode/agents/*.md` at the Command Code project root only |
| Personal | `~/.commandcode/agents/*.md` (`--global`) |

They load bundled → personal → project; first definition of a name wins.
Personal therefore shadows project on a name collision. Nested package
`.commandcode/agents` is not Command Code project config. agentscan
inventories each readable file and sets `effective`. Spec/runtime
`commandcode.agent.*` checks skip shadowed files.

## Name

Quoted table: `name` is required, default **filename**. Do not invent a
missing-name error until that fallback is applied. Only these keys are read;
anything else is ignored. Unknown frontmatter keys are not type-checked.

`reasoningEffort` is documented as of 2026-09-02 (string, default "model
default"). Quoted: "At load time an unknown level (a typo like `meduim`) is
dropped with a warning, and the agent falls back to the model default - the
file still loads." A wrong value is therefore not a load failure, and this
scanner emits nothing for it.

Sanitized to `a-z A-Z 0-9 _ -`. Sanitised names still load — do not treat
Claude's lowercase-hyphen identifier rule as a Command Code load failure.

Reserved names: `explore`, `plan`, `review`, `general`. Quoted:

> A custom file with one of these names is ignored.

## Fields (types and enums only)

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `name` | string | yes (filename fallback) | |
| `description` | string | no | default `""` — do not emit missing-description |
| `tools` | string or string[] | no | `"*"` or a list; do not enumerate tool ids |
| `disallowedTools` | string or string[] | no | same format |
| `model` | string | no | any `/model` id — **do not enumerate** |
| `maxTurns` | positive integer | no | default: `subagentMaxTurns` setting, else 200 (was 100 on 2026-09-03); `0` and `-1` are invalid |
| `permissionMode` | string | no | default `inherit`; overrides: `default`, `accept-edits`, `yolo`, `plan`, `dont-ask` (`auto-accept`, `bypass` are aliases) |
| `reasoningEffort` | string | no | invalid values fall back with a warning; file still loads — no check |
| `background` | boolean | no | |
| `showOutput` | boolean | no | |

CHANGED-MEANING (read 2026-11-14), `permissionMode` enum. Previous capture
(2026-09-02): "Overrides the session mode: default, auto-accept, bypass, plan,
dont-ask." Live (2026-11-14): "Overrides the session mode: default,
accept-edits, yolo, plan, dont-ask (auto-accept and bypass accepted as
aliases). A session already in plan/yolo wins." Affected rule:
`commandcode.agent.invalid-permission-mode` (`src/discover/commandcode.ts`
checks `COMMANDCODE_PERMISSION_MODES`, which must now include `accept-edits`
and `yolo`; the code is not changed by this doc refresh).

The Default column names `inherit`, the same way `model` documents "Omit or
set inherit". `COMMANDCODE_PERMISSION_MODES` therefore accepts `inherit`
alongside the override values; before 2026-09-02 an explicit
`permissionMode: inherit` was reported as
`commandcode.agent.invalid-permission-mode` at severity error.

CHANGED-MEANING (read 2026-11-14), `maxTurns` default. Previous capture: "default
100". Live: "subagentMaxTurns setting, else 200. Caps the agent's loop. Set
subagentMaxTurns in settings.json (1 to 1000 ...)". The live page does not
state a rule for `0` or `-1` on the per-agent field; that prior claim is
unverified by this refresh. Rule-affected: none found in `commandcode.agent.*`
(`invalid-field-type` covers type only).

Validate documented types and the `permissionMode` enum. Do not invent
unknown-model or unknown-tool checks (same failure class as the 9-of-31 hook
list). Do not enumerate model ids. Do not invent a type rule for unknown
agent frontmatter keys.

`commandcode.agent.invalid-field-type` covers every documented typed field
when the value is present and the type is wrong. Filename fallback for a
missing `name` remains valid; a non-string `name` is a type error.

## Staleness risk: HIGH
