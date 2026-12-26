# Check inventory — 2026-09-02 re-verification

**Read:** 2026-12-26 (tables updated; the audit itself is 2026-09-02, with a 2026-09-03 addendum)
**Scope:** every one of the 99 ids in `src/checks/registry.ts`, re-read against
the official page each one cites. This file is the audit record; the per-page
captures next to it hold the quoted lines.

Method: for each check, open the source page listed in the capture, find the
sentence the check enforces, and compare it to what the code does. A check
**holds** when the page still says what the capture says and the code does
that. A check is **corrected** when the page documents a valid shape the code
reported as broken — the false-positive class this repository exists to avoid.
Nothing here was checked against what appears in real projects.

Context7 was the intended first stop; its monthly quota was exhausted on the
day, so every page was fetched directly from the vendor (curl / fetch, no
mirrors). The Agent Skills reference validator source was read from GitHub.

## 2026-09-03 Context7 + official-doc re-read

Registry is 103 checks. Context7 first (`/websites/code_claude`,
`/openai/codex`, `/websites/cursor`, `/websites/github_en_copilot`,
`/google-gemini/gemini-cli`, `/websites/commandcode_ai`,
`/websites/opencode_ai_v2`, `/xai-org/grok-build`, `/websites/continue_dev`),
then the vendor pages themselves. `bun run spec:check` reported no hook-event
drift. Two page hashes moved; both were re-read:

| URL | Hash | Check impact |
|-----|------|--------------|
| https://learn.chatgpt.com/docs/extend/mcp | `d46b860d6b9f9246` → `4552797adf68eefe` | New optional OAuth / approval / `http_headers_helper` fields. Launch is still STDIO `command` or HTTP `url`. `codex.mcp.no-launch` holds. |
| https://github.com/google-gemini/gemini-cli/blob/main/docs/tools/mcp-server.md | `b3caeea9922157ed` → `e06f5d588af70902` | New env-sanitization prose and a `mcp_config.json` example for standard MCP clients. Launch is still `command` / `url` / `httpUrl`. `gemini.mcp.*` holds. |

Spot-checked against live pages (no check-code change):

- Claude: 34 hook events; handler `type` enum; `streamable-http` alias; reserved MCP names
- Grok: 14 events; `command` / `http`
- Windsurf: 12 snake_case events; `command` or `powershell`; MCP `serverUrl` or `url`; 12k / 6k rule budgets; `trigger`
- Agent Skills: required `name` / `description`; unicode lowercase; `metadata` map; 500-line rec
- Cursor: `.mdc`; “Keep rules under 500 lines”
- Antigravity: `command` or `serverUrl`; `url` / `httpUrl` still unsupported
- OpenCode V2: `mcp.servers`; `type` `local` / `remote`; local `command` is argv
- Command Code agents: reserved `explore` / `plan` / `review` / `general`; `permissionMode` default `inherit`

Kiro / Cline / Roo / Kilo / Junie pages were read 2026-09-07. The scanner
opens Kiro `.kiro/hooks/*.json` + `.kiro/skills` and Cline / Roo / Kilo /
Junie skill directories. Cline hooks and Cline agents stay unread (no quoted
event list or filename pattern); `.kiro/agents` was added later, as inventory
only. See plans 045–049.
See [codex-mcp.md](codex-mcp.md) and [gemini-mcp.md](gemini-mcp.md).

## 2026-12-26 full re-read

Every page in `SPEC_SURFACES` was read again and the rows below were brought up
to date. Regression tests: `tests/unit/spec-drift-2026-12-26.test.ts`. A row
changed on that date says so.

False positives fixed:

| id | What was reported | Published line |
|----|-------------------|----------------|
| `claude.hook.unknown-event` | `Interrupt` | event table, 35 names |
| `devin.hook.unknown-event` | `PreCompact`, `SessionTitle` | event table, 10 names |
| `vscode.hook.unknown-event` | Copilot aliases such as `preToolUse` in a versionless hook file | "Local accepts PascalCase and Copilot event aliases in hook files" |
| `vscode.hook.unknown-event`, `vscode.hook.unknown-handler-type` | Copilot events and `http` handlers in `.github/agents` frontmatter | Copilot: "Runtime names such as `postToolUse` and aliases such as `PostToolUse` are accepted." |
| `cursor.hook.command-without-command` | `type: "prompt"` with a `prompt` and no `command` | the page's own prompt example |
| `cursor.hook.missing-script` | user hooks resolved against the project | user hooks "Run from `~/.cursor/`" |
| `qwen.hook.unknown-event` | the `hooks.disabled` list | "add the hook's name or its stable `hookKey` to `hooks.disabled` in `settings.json`" |
| `kiro.hook.unknown-event` | `SubagentStop`, `PermissionRequest`, `permissionRequest` | "The camelCase alias `permissionRequest` is also accepted." |
| `*.hook.missing-script` | the quoted part of `"$VAR/dir"/x.sh`, read as the whole path; `"$VAR"/x.sh` was not checked at all | shell quoting; the Claude page's own skill example uses the second form |
| `claude.hook.unknown-event` | Qwen events in `.qwen/skills` frontmatter (now the Qwen profile) | "`hooks:` is read for project, user, and bundled Skills." |
| `factory.hook.missing-script` | a path starting with `%FACTORY_PROJECT_DIR%` | "cmd.exe expands `%NAME%`" |
| `config.unreadable` | comments or a BOM in Factory hook and settings files | "JSONC comments or a UTF-8 byte order mark": "Accepted." |
| `gemini.mcp.no-launch` | an entry with only override keys for an extension's server | "you can still override its settings in your local `settings.json`" |
| `mcp.literal-env`, `mcp.literal-credential` | `${env:api-key}`, `${command:...}`, and `${amp:id-token}` in an Amp server | Cursor, VS Code and Amp MCP pages |
| `agent-skills.skill.name-does-not-match-directory` | Kilo skills | "the `name` field does not need to match the folder" |
| `skill.description-budget`, `skill.duplicate-description` | Claude skills with `disable-model-invocation: true` | "Description not in context, full skill loads when invoked" |

Switched-off config no longer gets runtime findings: `disableAllHooks` (Claude,
Copilot CLI, Qwen), Qwen `enabled: false` and names in `hooks.disabled`, Factory
`hooksDisabled`, MCP servers with `disabled: true` (Devin, Antigravity, Factory,
OpenCode V2) or `enabled: false` (Codex, Zed, Goose, OpenCode V1), and Gemini and Qwen
`mcp.excluded` / `mcp.allowed`. Secret checks on those MCP entries still run, and
`budget.mcp` does not count them. `qwen.hook.missing-script` now resolves `$QWEN_PROJECT_DIR`.

Severity and label changes: `agent-skills.skill.description-too-long` is a
warning for Junie, and `windsurf.rule.missing-trigger` is a
`vendor-recommendation`.

Known gaps, not checked: literal OAuth client secrets, Claude skill names that do
not load ([skills.md](skills.md)), `.claude/AGENTS.md`, Roo `skills-{mode}`
directories, a Qwen prompt hook without `prompt`, a Qwen `args` that is not a
list of strings, Factory `args` outside a plugin, and Factory droid `tools`
values that fail validation. Still checked although switched off: Qwen hooks that
`hooks.disabled` lists by `hookKey`, and MCP servers that another file or
`gemini mcp disable` switches off.

## Result

| Verdict | Count |
|---------|-------|
| Holds | 93 |
| Corrected (false positive on a documented, working config) | 6 ids, 7 corrections |
| Removed / downgraded | 0 |

The seven corrections (two on `commandcode.mcp.invalid-transport`), with the
published line each rests on, are in [Corrections](#corrections). Regression
tests: `tests/unit/spec-reverify-2026-09.test.ts`.

**Added after this audit, same day:** PR #13 merged three Windsurf Cascade
hook checks (`windsurf.hook.unknown-event`, `windsurf.hook.missing-script`,
`windsurf.hook.command-without-command`; [windsurf-hooks.md](windsurf-hooks.md))
and the `.windsurf/skills` surface ([windsurf-skills.md](windsurf-skills.md)),
bringing the registry to 102. They are not in the tables below. At merge time
both source pages were re-read: the 12 snake_case events match the page, and
"At least one of `command` or `powershell` must be specified" was quoted
verbatim. As of 2026-12-26 that contract has no live source; see
[windsurf-hooks.md](windsurf-hooks.md). Their content hashes are in `scripts/spec-hashes.json`.

**Added in plan 039:** `mcp.literal-credential` (security; headers / auth
literals) and Copilot CLI inline settings discovery (existing
`copilot.hook.*` ids). Registry becomes 103.

**Added 2026-09-03:** nine hook checks for two surfaces this tool had been
silent on — Gemini CLI hooks in `.gemini/settings.json`
(`gemini.hook.unknown-event`, `.missing-script`, `.invalid-group`,
`.command-without-command`, `.unknown-handler-type`;
[gemini-hooks.md](gemini-hooks.md)) and Cursor `.cursor/hooks.json`
(`cursor.hook.unknown-event`, `.missing-script`, `.command-without-command`,
`.unknown-handler-type`; [cursor-hooks.md](cursor-hooks.md)). Registry becomes
112. They are not in the tables below. Both products documented hooks after the
2026-09-02 audit; neither file was read, so the failure was silence, not a false
positive. Both source pages were read in full at merge time: Gemini's 11
PascalCase events and Cursor's 21 camelCase events each match their page, and
`spec:check` now diffs both sets. Their content hashes are in
`scripts/spec-hashes.json`.

**Added 2026-09-03 (plan 043):** no new checks — the registry stays at 112 —
but every entry now carries a required `source` naming the page and the capture
it rests on, and `tests/unit/rule-sources.test.ts` enforces the join this file
records only in prose. Three entries were corrected against their own captures:
`mcp.command-missing`, `security.hardcoded-secret` and `mcp.literal-credential`
are cross-provider judgements, not lines on Claude's MCP page, and now say so.
The tables below remain the 2026-09-02 audit; `agentscan rules --json` is the
current machine-readable inventory.

## Inventory

Severity is what the check emits; provenance is the registry label. Source is
the page re-read on 2026-09-02.

### Scanner limits and unreadable input

| id | sev | provenance | source | verdict |
|----|-----|------------|--------|---------|
| `config.unreadable` | error / info | internal-consistency | n/a (parser result) | holds; info for EACCES/EPERM (permission of the scan, not a file defect) |
| `scan.truncated` | info | internal-consistency | n/a (scan cap) | holds |

### Claude Code hooks — [hook-events.md](hook-events.md), [hook-sources.md](hook-sources.md)

Source: https://code.claude.com/docs/en/hooks

| id | sev | provenance | verdict | note |
|----|-----|------------|---------|------|
| `claude.hook.unknown-event` | error | spec-required | holds | 35 names in the event table (`Interrupt` added 2026-12-26); matches `KNOWN_HOOK_EVENTS` exactly |
| `claude.hook.missing-script` | error | internal-consistency | holds | new `args` exec form already walked; `${CLAUDE_PLUGIN_DATA}` is skipped, not guessed; no finding when `disableAllHooks` is `true` (2026-12-26) |
| `claude.hook.invalid-group` | error | internal-consistency | holds | every official example nests `{ matcher, hooks }` |
| `claude.hook.command-without-command` | error | spec-required | holds | "`command` — yes" |
| `claude.hook.http-without-url` | error | spec-required | holds | "`url` — yes" |
| `claude.hook.mcp-tool-without-server-or-tool` | error | spec-required | holds | "`server` — yes", "`tool` — yes" |
| `claude.hook.unknown-handler-type` | error | spec-required | holds | "`type` — yes — `command`, `http`, `mcp_tool`, `prompt`, or `agent`" |
| `claude.hook.prompt-without-prompt` | error | spec-required | holds | "`prompt` — yes" for prompt and agent |
| `claude.hook.incompatible-handler` | error | spec-required | holds | five groups (2026-12-26): 12 events take all five types; `PermissionRequest` all but `agent`; 20 take command/http/mcp_tool, `Interrupt` included; `SessionStart` command/mcp_tool; `Setup` command only |

### Native VS Code hooks — [vscode-hooks.md](vscode-hooks.md)

Sources: https://code.visualstudio.com/docs/agents/reference/hooks-reference · https://code.visualstudio.com/docs/agent-customization/hooks

| id | sev | provenance | verdict | note |
|----|-----|------------|---------|------|
| `vscode.hook.unknown-event` | error | spec-required | holds | the same eight PascalCase events, plus their Copilot aliases: "Local accepts PascalCase and Copilot event aliases in hook files" (2026-12-26). Agent frontmatter also accepts Copilot events |
| `vscode.hook.missing-script` | error | internal-consistency | holds | OS overrides still selected by host platform |
| `vscode.hook.invalid-group` | error | internal-consistency | holds | |
| `vscode.hook.command-without-command` | error | spec-required | holds | "Use an explicit `type: "command"` and at least one command property in this format"; `bash` / `powershell` count as fallbacks |
| `vscode.hook.unknown-handler-type` | error | spec-required | holds | same line; an entry without `type` is a command hook, and agent frontmatter also accepts `http` (2026-12-26) |

### Copilot CLI hooks — [copilot-hooks.md](copilot-hooks.md)

Source: https://docs.github.com/en/copilot/reference/hooks-reference

| id | sev | provenance | verdict | note |
|----|-----|------------|---------|------|
| `copilot.hook.unknown-event` | error / warning | spec-required | **corrected** | 14 camelCase names hold; PascalCase `SessionEnd`, `PostToolUseFailure`, `ErrorOccurred`, `PermissionRequest` are documented and were rejected. An undocumented PascalCase twin of a documented camelCase event (e.g. `Notification`) is a warning naming the documented spelling (heuristic, audit 2026-11-13) |
| `copilot.hook.missing-script` | error | internal-consistency | holds | also path-checks `exec`; no finding when `disableAllHooks` is `true` in that `version: 1` file or in the deciding Copilot `settings.json` (2026-12-26) |
| `copilot.hook.command-without-command` | error | spec-required | **corrected** | "one of `bash`, `powershell`, or `command`, unless `exec` is specified" — `exec` was not accepted |
| `copilot.hook.http-without-url` | error | spec-required | holds | "`url` — Yes" |
| `copilot.hook.prompt-without-prompt` | error | spec-required | holds | "`prompt` — Yes" |
| `copilot.hook.unknown-handler-type` | error | spec-required | holds | command / http / prompt; `type` defaults to command |
| `copilot.hook.incompatible-handler` | error | spec-required | holds | "Prompt hooks … are only supported on `sessionStart`" |

### Command Code hooks — [commandcode-hooks.md](commandcode-hooks.md)

Source: https://commandcode.ai/docs/hooks · https://commandcode.ai/docs/settings

| id | sev | provenance | verdict | note |
|----|-----|------------|---------|------|
| `commandcode.hook.unknown-event` | error | spec-required | holds | table lists exactly `PreToolUse`, `PostToolUse`, `Stop`, `SessionStart` |
| `commandcode.hook.missing-script` | error | internal-consistency | holds | |
| `commandcode.hook.invalid-group` | error | spec-required | holds | "`hooks` — Required — array"; "`matcher` — Optional — string" |
| `commandcode.hook.command-without-command` | error | spec-required | holds | "`command` — Required when `type: "command"` — string" |
| `commandcode.hook.unknown-handler-type` | error | spec-required | holds | "`type` — Required — Supports command adapter only" |
| `commandcode.hook.timeout-out-of-bounds` | error | spec-required | holds | settings page: `timeout` is 0–600 seconds |

### Grok Build hooks — [grok-hooks.md](grok-hooks.md)

Source: https://docs.grok.com/build/features/hooks (moved from https://docs.x.ai/build/features/hooks, 2026-12-26)

| id | sev | provenance | verdict | note |
|----|-----|------------|---------|------|
| `grok.hook.unknown-event` | error | spec-required | holds | 14 names in the event table |
| `grok.hook.missing-script` | error | internal-consistency | holds | |
| `grok.hook.invalid-group` | error | spec-required | holds | nested example; matcher is a regex string |
| `grok.hook.command-without-command` | error | spec-required | holds | |
| `grok.hook.http-without-url` | error | spec-required | holds | "`type` is `"command"` or `"http"` (with a `url` to POST the event to)" |
| `grok.hook.unknown-handler-type` | error | spec-required | holds | same line |

### Skills — [skills.md](skills.md), [agent-skills.md](agent-skills.md), [grok-skills.md](grok-skills.md)

Sources: https://code.claude.com/docs/en/skills · https://agentskills.io/specification · skills-ref validator · https://docs.grok.com/build/features/skills-plugins-marketplaces (moved from https://docs.x.ai/build/features/skills-plugins-marketplaces, 2026-12-26)

| id | sev | provenance | verdict | note |
|----|-----|------------|---------|------|
| `skill.missing-skill-md` | warning | internal-consistency | holds | "A skill is a directory containing, at minimum, a `SKILL.md` file" |
| `claude.skill.missing-frontmatter` | warning | spec-required | holds | the skill still loads: "it treats the whole file, `---` markers included, as skill content"; the reason text is about the lost `description` (2026-12-26) |
| `claude.skill.missing-description` | info | vendor-recommendation | holds | "If omitted, uses the first non-empty line of the markdown content" |
| `agent-skills.skill.missing-frontmatter` | error | spec-required | holds | "must contain YAML frontmatter" |
| `agent-skills.skill.missing-name` | error | spec-required | holds | "`name` — Yes" |
| `agent-skills.skill.missing-description` | error | spec-required | holds | "`description` — Yes … Non-empty" |
| `agent-skills.skill.invalid-name` | error | spec-required | **corrected** | "unicode lowercase alphanumeric"; validator uses `isalnum()` + lowercase; ASCII regex rejected `résumé-builder` |
| `agent-skills.skill.name-does-not-match-directory` | error | spec-required | holds | "Must match the parent directory name"; not applied to Junie, Qwen, Factory or Kilo (Kilo since 2026-12-26) |
| `agent-skills.skill.name-too-long` | error | spec-required | holds | "Must be 1-64 characters" |
| `agent-skills.skill.description-too-long` | error / warning | spec-required | holds | "Must be 1-1024 characters"; warning for Junie, "Descriptions longer than 1,024 characters are truncated." (2026-12-26) |
| `agent-skills.skill.invalid-compatibility` | error | spec-required | holds | "Must be 1-500 characters if provided" |
| `agent-skills.skill.invalid-metadata` | error | spec-required | holds | "A map from string keys to string values" |
| `agent-skills.skill.invalid-allowed-tools` | error | spec-required | holds | "A space-separated string" (Agent Skills profile only; Claude and Grok accept lists) |
| `agent-skills.skill.body-too-large` | info | vendor-recommendation | holds | "Keep your main `SKILL.md` under 500 lines" |
| `grok.skill.missing-frontmatter` | error | spec-required | holds | "`SKILL.md` starts with YAML frontmatter"; name/description optional |
| `skill.broken-reference` | warning | internal-consistency | holds | "use relative paths from the skill root" |
| `skill.duplicate-description` | info | heuristic | holds | labelled heuristic; no spec claim; Claude skills with `disable-model-invocation: true` are left out (2026-12-26) |
| `skill.locked-not-installed` | warning | internal-consistency | holds | lockfile vs disk |
| `skill.not-in-lock` | info | heuristic | holds | installer policy |
| `skill.description-budget` | info | vendor-recommendation | holds | "1% of the model's context window"; "capped at 1,536 characters"; Claude skills with `disable-model-invocation: true` are left out (2026-12-26) |
| `skill.no-lockfile` | info | heuristic | holds | opt-in only |

### Agents — [agents.md](agents.md), [claude-subagents.md](claude-subagents.md), [commandcode-agents.md](commandcode-agents.md)

Sources: https://code.claude.com/docs/en/sub-agents · https://commandcode.ai/docs/agents

| id | sev | provenance | verdict | note |
|----|-----|------------|---------|------|
| `claude.agent.missing-frontmatter` | error | spec-required | holds | skip list: "An opening `---` that isn't the file's first line … treats it as documentation" |
| `claude.agent.missing-description` | error | spec-required | holds | skip list: "A `name` but no `description`: Claude Code skips the file" |
| `claude.agent.missing-name` | error | spec-required | holds | skip list: "No `name`: … treats the file as documentation" |
| `claude.agent.duplicate-name` | error | spec-required | holds | scoped to one `.claude/agents/` tree; nested layers are nearest-wins |
| `claude.agent.invalid-name` | error | spec-required | **corrected 2026-11-13** | "Unique identifier of at most 256 characters, such as code-reviewer or reviewer-v2 … Names can't contain `:`"; the lowercase-and-hyphens wording is gone from the page |
| `commandcode.agent.reserved-name` | error | spec-required | holds | "Reserved names (explore, plan, review, general) … A custom file with one of these names is ignored" |
| `commandcode.agent.invalid-permission-mode` | error | spec-required | **corrected** | Default column is `inherit`; explicit `permissionMode: inherit` was reported as invalid |
| `commandcode.agent.invalid-field-type` | error | spec-required | holds | typed table unchanged; `reasoningEffort` now documented, invalid values fall back and load — no check |

### MCP — [mcp.md](mcp.md) and the per-provider `*-mcp.md` files

| id | sev | provenance | source | verdict | note |
|----|-----|------------|--------|---------|------|
| `claude.mcp.no-launch` | error | spec-required | code.claude.com/docs/en/mcp | holds | |
| `claude.mcp.url-without-type` | error | spec-required | same | holds | quote verbatim on the page |
| `claude.mcp.reserved-name` | error | spec-required | same | holds | `workspace`, `claude-in-chrome`, `computer-use`, `Claude Preview`, `Claude Browser` |
| `mcp.command-missing` | error | internal-consistency | all | holds | skipped for a server its own file switches off (2026-12-26) |
| `security.hardcoded-secret` | error | security | all | holds | token shapes; value never echoed |
| `mcp.literal-env` | warning | security | all | **corrected** | Gemini documents `%VAR_NAME%` (Windows) as interpolation; it was reported as a literal. `${env:api-key}` and `${command:...}` count as references since 2026-12-26 |
| `vscode.mcp.no-launch` | error | spec-required | code.visualstudio.com/…/mcp-configuration | holds | `servers` wrapper; `command` or `url` |
| `cursor.mcp.no-launch` | error | spec-required | docs.grok.com/build/agents-window/mcp (moved from cursor.com/docs/context/mcp) | holds | `command` or `url`; no url-without-type rule |
| `antigravity.mcp.no-launch` | error | spec-required | antigravity.google/docs/mcp | holds | `command` or `serverUrl`; "You can also use `url`"; `httpUrl` is not a launch field; skipped for `disabled: true` (2026-12-26) |
| `codex.mcp.no-launch` | error | spec-required | learn.chatgpt.com/docs/extend/mcp | holds | "`command` (required)" / "`url` (required)"; skipped for `enabled = false` (2026-12-26) |
| `gemini.mcp.no-launch` | error | spec-required | gemini-cli docs/tools/mcp-server.md | holds | "Required (one of the following)": `command`, `url`, `httpUrl`; an entry with only override keys is an extension override and is not reported, nor is a server in `mcp.excluded` or missing from a set `mcp.allowed` (2026-12-26) |
| `gemini.mcp.underscore-alias` | warning | vendor-recommendation | same | holds | "Do not use underscores (`_`) in your MCP server names" |
| `opencode.mcp.no-launch` | error | spec-required | opencode.ai/docs/mcp-servers/ (moved from opencode.ai/v2/docs/mcp-servers) | holds | fallback only; every `opencode.mcp.*` finding is skipped for V2 `disabled: true` and V1 `enabled: false` (2026-12-26) |
| `opencode.mcp.missing-type` | error | spec-required | same | holds | "must be `"local"`" / "must be `"remote"`" |
| `opencode.mcp.local-without-command` | error | spec-required | same | holds | "`command` — Yes" |
| `opencode.mcp.remote-without-url` | error | spec-required | same | holds | |
| `opencode.mcp.invalid-launch-for-type` | error | spec-required | same | holds | |
| `opencode.mcp.command-not-array` | error | spec-required | same | holds | "Executable followed by its arguments"; every example is an array |
| `continue.mcp.no-launch` | error | spec-required | docs.continue.dev/…/mcp + /reference | holds | `command`, `url`, or hub `uses:` |
| `continue.mcp.missing-block-metadata` | error | spec-required | same | holds | "include the required metadata fields (`name`, `version`, `schema`)" |
| `commandcode.mcp.no-launch` | error | spec-required | commandcode.ai/docs/mcp | holds | |
| `commandcode.mcp.invalid-transport` | error | spec-required | same + code.claude.com/docs/en/mcp | **corrected** | Claude's `streamable-http` alias on shared `.mcp.json`, and `sse` ("OAuth works with HTTP and SSE transport servers") on Command Code files, were reported as invalid |
| `commandcode.mcp.http-without-url` | error | spec-required | same | holds | schema tab: `transport: "http"` + `url` |
| `commandcode.mcp.stdio-without-command` | error | spec-required | same | holds | |
| `grok.mcp.no-launch` | error | spec-required | docs.grok.com/build/features/mcp-servers (moved from docs.x.ai) | holds | `command` or `url`; no `type` |
| `windsurf.mcp.no-launch` | error | spec-required | docs.devin.ai/windsurf/plugins/cascade/mcp (moved from docs.windsurf.com/windsurf/cascade/mcp) | holds | "requires a `serverUrl` or `url` field" |

### Budgets and rule files — [thresholds.md](thresholds.md), [cursor-rules.md](cursor-rules.md), [windsurf-rules.md](windsurf-rules.md), [codex-agents-md.md](codex-agents-md.md)

| id | sev | provenance | source | verdict | note |
|----|-----|------------|--------|---------|------|
| `budget.agents-md` | info | heuristic | agents.md | holds | page has no size rule; stays labelled heuristic |
| `budget.claude-md` | info | vendor-recommendation | code.claude.com/docs/en/memory | holds | "Size: target under 200 lines per CLAUDE.md file" |
| `budget.agents` | info | heuristic | secondary | holds | labelled heuristic |
| `budget.mcp` | info | heuristic | secondary | holds | labelled heuristic; switched-off servers are not counted, shadowed ones are (2026-12-26) |
| `harness.boosters` | info | heuristic | Anthropic, Unhobbling agent harnesses (2026-12-08) | holds | more than 5 all-caps IMPORTANT/MUST/CRITICAL/NEVER/ALWAYS/MANDATORY per file, fences skipped |
| `harness.reasoning-scaffold` | info | heuristic | Anthropic, Unhobbling agent harnesses (2026-12-08) | holds | think step by step / out loud, `<thinking>` / `<brainstorm>` |
| `harness.verification-ritual` | info | heuristic | Anthropic, Unhobbling agent harnesses (2026-12-08) | holds | double-check, re-verify, verify after every/each |
| `harness.per-edit-reviewer` | info | heuristic | Anthropic, Unhobbling agent harnesses (2026-12-08) | holds | PostToolUse on Edit/Write (or any tool) whose handler is agent/prompt or launches claude -p, codex, gemini -p, aider, llm, opencode run |
| `harness.low-max-turns` | info | heuristic | Anthropic, Unhobbling agent harnesses (2026-12-08) | holds | Claude agent `maxTurns` from 1 to 19 |
| `harness.dead-reference` | info | heuristic | Anthropic, Unhobbling agent harnesses (2026-12-08) | holds | backticked relative path with a slash and an extension, missing from the file's directory and every ancestor |
| `codex.budget.instructions` | info | vendor-recommendation | learn.chatgpt.com/…/agents-md | holds | "stops adding files once the combined size reaches … `project_doc_max_bytes` (32 KiB by default)" |
| `cursor.rule.too-large` | info | vendor-recommendation | docs.grok.com/build/agents-window/rules (moved from cursor.com/docs/rules) | holds | "Keep rules under 500 lines" |
| `windsurf.rule.too-large` | info | vendor-recommendation | docs.devin.ai/windsurf/plugins/cascade/memories (moved from docs.windsurf.com/…/memories) | holds | "Rules files are limited to 12000 characters each" |
| `windsurf.rule.global-too-large` | — | — | same | removed after this audit | the 6,000-character limit is no longer on any page read |
| `windsurf.rule.missing-trigger` | info | vendor-recommendation | docs.devin.ai/desktop/devin-local/customizations (moved from docs.windsurf.com/…/memories) | holds; was `spec-required` until 2026-12-26 | "Each file can declare when it applies with `trigger` frontmatter": optional, so the finding only asks to state the mode |

## Corrections

Each row is a configuration the vendor documents as valid that agentscan
reported as broken, reproduced with `agentscan check` before the fix.

| # | id | what fired | published line | fix |
|---|----|------------|----------------|-----|
| 1 | `commandcode.mcp.invalid-transport` | `.mcp.json` entry `{ "type": "streamable-http", "url": … }` → error | Claude MCP: "the `type` field accepts `streamable-http` as an alias for `http`" | `streamable-http` added to `CLAUDE_MCP_TRANSPORTS` |
| 2 | `commandcode.mcp.invalid-transport` | `transport: "sse"` in `.commandcode/settings.json` `mcp.servers` → error | Command Code MCP: "OAuth works with HTTP and SSE transport servers" | `sse` tolerated on Command Code files (`COMMANDCODE_TOLERATED_MCP_TRANSPORTS`) |
| 3 | `agent-skills.skill.invalid-name` | `.agents/skills/résumé-builder` with `name: résumé-builder` → error | Agent Skills: "unicode lowercase alphanumeric characters"; skills-ref: `isalnum()` + `name == name.lower()` | `^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$` plus lowercase equality |
| 4 | `copilot.hook.command-without-command` | `{ "type": "command", "exec": "my-guard", "args": […] }` in a `version: 1` file → error | Copilot: "One of `bash`, `powershell`, or `command`, unless `exec` is specified" | `exec` accepted as the launch; `args` passed through; `exec` path-checked |
| 5 | `copilot.hook.unknown-event` | `SessionEnd`, `PostToolUseFailure`, `ErrorOccurred`, `PermissionRequest` in a `version: 1` file → 4 errors | Copilot: headings "`sessionEnd` / `SessionEnd`", "`postToolUseFailure` / `PostToolUseFailure`", "`errorOccurred` / `ErrorOccurred`"; "PascalCase `PermissionRequest`" | `COPILOT_PASCAL_ALIASES`, Copilot profile only |
| 6 | `mcp.literal-env` | `.gemini/settings.json` env `"GITHUB_TOKEN": "%GITHUB_TOKEN%"` → warning | Gemini: "or `%VAR_NAME%` (Windows only)" | `%VAR%` added to both interpolation regexes |
| 7 | `commandcode.agent.invalid-permission-mode` | `permissionMode: inherit` → error | Command Code agents: "permissionMode \| string \| No \| **inherit** \| Overrides the session mode: …" | `inherit` accepted |

A project that used only the documented Copilot forms (#4 + #5) scored
**50/100** before the fix and **100/100** after. The other five each cost 10
points (or 3 for #6) on a working configuration.

## Reviewed and deliberately not changed

- **`maxTurns` must be a positive integer.** The Command Code page types it as
  "integer" with default 100 and "Caps the agent's loop"; `0` and negatives
  stay rejected as a judgement, recorded in
  [commandcode-agents.md](commandcode-agents.md).
- **Copilot `Notification` PascalCase.** Only the payload shows
  `hook_event_name: "Notification"`; there is no `notification` /
  `Notification` heading. Not added. See [copilot-hooks.md](copilot-hooks.md).
- **Claude `type: "mcp-tool"`.** The scanner accepts the hyphen spelling as an
  alias; the page documents only `mcp_tool`. Accepting is the safe direction
  and costs nothing, so it stays.
- **Codex `project_doc_max_bytes` wording.** config-advanced says "how much to
  read from each AGENTS.md file"; the AGENTS.md guide says the cap is on the
  combined size. The guide is the detailed source; combined stays.
- **Cursor `auth.CLIENT_SECRET` literals.** Closed in plan 039 by
  `mcp.literal-credential`, which inspects `headers`, `http_headers`, and
  `auth` (field paths only; values never echoed). Grok `{{session_id}}` and
  Gemini `%VAR%` in those maps are interpolation, not literals.

## Re-run

Everything above can be re-checked with the release-time script:

```bash
bun run spec:check
```

It diffs the Claude, VS Code, Copilot CLI (camelCase, Copilot-only, and the
PascalCase aliases), Command Code, and Grok event sets against the live pages
and warns when any capture is over 90 days old.
