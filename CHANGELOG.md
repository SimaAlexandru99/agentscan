# Changelog

Notable changes to `@chimix/agentscan`. Dates are UTC publish days from git
and the existing GitHub releases. The `check` path stays offline and
read-only in every version below.

GitHub already has release pages for [v0.1.0](https://github.com/SimaAlexandru99/agentscan/releases/tag/v0.1.0)
and [v0.4.0](https://github.com/SimaAlexandru99/agentscan/releases/tag/v0.4.0).
0.9.0 was planned as a separate train and shipped inside 1.0.0.
1.0.1 is the shared-MCP hotfix; it is documented below and ships inside 1.1.0
(the published package version). A separate 1.0.1 npm tag would need an
intermediate commit that this train does not cut.

## Unreleased

Adds six `harness.*` heuristics at `info`, from Anthropic's "Unhobbling agent
harnesses" (2026-12-08): all-caps boosters, reasoning scaffolds, verification
rituals, per-edit LLM reviewer hooks, `maxTurns` below 20, and backticked
file paths that do not exist. **169 checks**.

Spec refresh, vendor pages re-read on 2026-12-26. Documented configuration
that was reported by mistake no longer is:

- Claude Code: `Interrupt` is a known hook event (35 events) for `command`,
  `http`, and `mcp_tool` handlers. `disableAllHooks` is honoured, with the
  first of local, project, and (`--global`) user settings that sets it
  deciding, also when the scanned repository is itself a plugin. Skills with `disable-model-invocation: true` no longer count
  toward the listing budget or duplicate descriptions.
- Cursor: a `type: "prompt"` hook with a `prompt` needs no `command`. Scripts in
  `~/.cursor/hooks.json` resolve from `~/.cursor`, not the scanned project,
  also when the scanned directory is the home directory.
- VS Code and Copilot: `.github/agents` frontmatter hooks accept Copilot events
  and `http` handlers beside the VS Code ones. A `.github/hooks` file without
  `version` accepts Copilot aliases such as `preToolUse`. `disableAllHooks` is
  honoured in hook files and Copilot settings.
- Devin: `PreCompact` and `SessionTitle` are known events.
- Kiro: `SubagentStop`, `PermissionRequest`, and the alias `permissionRequest`
  are known triggers.
- Qwen Code: hook names in `hooks.disabled`, `disableAllHooks`, and `enabled: false` are
  honoured; hooks in `.qwen/skills` use Qwen's events; `$QWEN_PROJECT_DIR`
  scripts are now checked.
- Factory Droid: hook and settings files may carry comments, trailing commas,
  and a BOM. A `%NAME%` script path is not treated as a relative path.
  `hooksDisabled` is honoured, the nearest level that sets it deciding.
- Hook scripts: a partly quoted path such as `"$CLAUDE_PROJECT_DIR"/x.sh` is read
  as one word, so a missing script there is now reported and an existing
  `"$VAR/dir"/x.sh` no longer is. Leading `NAME=value` words, escaped spaces, and
  redirections after a word follow the shell. A path with a second variable or a
  glob, and a project variable under `--global-only`, are not checked.
- MCP: `${env:api-key}`, `${command:id}`, and Amp's `${amp:id-token}` count as
  references. Servers with `disabled: true` (Devin, Antigravity, Factory,
  OpenCode V2) or `enabled: false` (Codex, Zed, Goose, OpenCode V1), and Gemini and Qwen
  servers outside `mcp.allowed` or in `mcp.excluded`, get no launch findings and
  do not count toward `budget.mcp` (secret checks still run). A Gemini entry with only override keys may belong
  to an extension and is not `gemini.mcp.no-launch`.
- Skills: Kilo does not require `name` to match the folder. For Junie a
  description over 1024 characters is a `warning`, because Junie truncates it.
- `windsurf.rule.missing-trigger` is `vendor-recommendation`: the page makes
  `trigger` optional.
- Source links follow the moved Cursor, Grok, Codex, Roo, OpenCode, and Windsurf
  pages. `windsurf.hook.*` has no live vendor page any more; its capture is the
  last published text.
- `spec:check` also reports new one-word hook events.

## 2.5.0 — 2026-12-01

Spec refresh: every vendor page `spec:check` flagged was re-read on
2026-12-01 against its capture (`docs/spec/`). **164 checks**, **757 tests**.

- Claude Code: `PreSkillShellCommand` is a known hook event (34 events). It
  takes `command`, `http`, and `mcp_tool` handlers. `Setup` now accepts only
  `command` hooks, so an `mcp_tool` hook there is
  `claude.hook.incompatible-handler`.
- Claude Code: a command hook with an `args` array, even `"args": []`, is exec
  form. Its `command` is one executable path and is never shell-split, so
  `/opt/my tools/run.sh` is no longer reported as a missing `/opt/my`.
- Codex: new `codex.hook.disabled` warning. Hooks are on by default;
  `[features] hooks = false` (or the deprecated `codex_hooks = false`) turns
  every `hooks.json` and inline `[hooks]` source off. The nearest project
  `config.toml` wins; the user one counts under `--global`.
- An empty `{}` MCP or settings file, and a Gemini `settings.json` with no
  `mcpServers` key, are no longer `config.unreadable`.
- Factory Droid: `settings.local.json` and `settings.json` `hooks` are read
  beside `hooks.json`, which replaces the same event in `settings.json` (even
  as `[]`). A `hooksDisabled` key in a hooks map is no longer an invalid event.
- VS Code Local hooks: an entry without `type` is a command hook, and a
  `bash` / `powershell` fallback counts as its command.

## 2.4.0 — 2026-11-15

- `check --global-only` scans only the documented global locations, with no
  project and no walk-up, from any directory. A home directory that has
  `.claude/` in it is no longer read as a project. The library equivalent is
  `analyze({ globalOnly: true })`.
- The package now has a library entry: `import { analyze, VERSION } from
  "@chimix/agentscan"` with type declarations. It keeps the `check` guarantees:
  read-only, no network. `dist/cli.js` is unchanged.
- `analyze({ home })` scans another user's home (for example a Windows home
  read from WSL) instead of the current one. The relocation variables of the
  user running the scan (`CODEX_HOME`, `CLAUDE_CONFIG_DIR`, `APPDATA`, ...) are
  ignored for that call. Library only; the CLI is unchanged.

## 2.3.1 — 2026-11-14

- Codex: `[hooks.state]`, the per-hook trust record Codex writes into
  `config.toml`, is no longer read as a hook group (it raised
  `config.unreadable` on every machine that had trusted a hook).

## 2.3.0 — 2026-11-14

Six more agents, each from a capture of its official docs read on
2026-11-14 (`docs/spec/`). Anything a capture lists as unverified never
raises an error. **163 checks**, **694 tests**.

- **Claude Desktop:** `claude_desktop_config.json` MCP servers under
  `--global` (macOS, Windows `%APPDATA%\Claude`, Linux); unknown top-level keys
  are ignored. Installed extension manifests
  (`Claude Extensions/<id>/manifest.json`):
  `claude-desktop.extension.missing-field` (warning; `dxt_version` is accepted).
- **Amp:** `amp.mcpServers` in the nearest `.amp/settings.json` and, under
  `--global`, `~/.config/amp/settings.json`; `~/.config/amp/skills` and
  `~/.config/agents/skills` as Agent Skills.
- **Zed:** `context_servers` in `.zed/settings.json` and the user settings
  (JSONC). Extension-provided servers and the `{path, args}` command form are
  launchable.
- **Qwen Code:** `.qwen/settings.json` MCP (`command` / `url` / `httpUrl`) and
  hooks (23 events, `command` / `http` / `prompt`), `.qwen/skills`.
- **Goose:** `config.yaml` extensions under `--global`; `sse` is flagged
  because Goose does not support it.
- **Factory Droid:** `.factory/mcp.json`, unwrapped `.factory/hooks.json` (user
  `settings.json` fallback), `.factory/skills`, and custom droids
  (`factory.droid.invalid-name`, `factory.droid.empty-body`).

## 2.2.0 — 2026-11-14

Aligned with the vendor docs re-read on 2026-11-14: all 46 drifted spec
captures were re-read, and `spec:check` is clean. **144 checks**,
**673 tests**.

- New `codex.agent.missing-field` (error): a Codex custom agent file
  (`.codex/agents/*.toml`, and `$CODEX_HOME/agents` under `--global`) must
  define string `name`, `description` and `developer_instructions`.
- Codex skills come from `.agents/skills` (repo walk and `~/.agents/skills`),
  as the Codex skills page documents. `.codex/skills` is no longer scanned.
- Copilot CLI project MCP: `.github/mcp.json` is read as `copilot-json`.
- `--global` reads `~/.cursor/skills`; Cline also reads `.clinerules/skills`.
- Antigravity skills: `name` is optional and defaults to the folder name.
- Command Code agents accept `permissionMode` `accept-edits` and `yolo`.
- Claude: an `agent` hook on `PermissionRequest` is incompatible; a skill
  without `description` falls back to the first non-empty line.
- Kiro accepts the CLI V3 `AgentSpawn` / `agentSpawn` spellings.
- `windsurf.hook.unknown-event` is a warning: the Cascade event table left the
  live docs (only `post_setup_worktree` is still quoted).

## 2.1.0 — 2026-11-14

Fewer false findings when the scan root is a home directory or `--global` is
on, from an audit of four machines (692 findings on one home, about 440 of
them false or noise). **143 checks**, **656 tests**. No rule id was added or
removed.

- `check --global` with no project in the working directory scans the
  documented global locations instead of exiting 2.
- `claude.agent.duplicate-name`: `~/.claude/agents` is read once when the scan
  root is home, so one file is no longer reported as its own duplicate.
- `claude.hook.missing-script`: a quoted script operand such as
  `"${CLAUDE_PLUGIN_ROOT}/scripts/x"` is unquoted before it is resolved.
- `config.unreadable`: `EACCES` and `EPERM` are an `info` permission note, once
  per path, and podman storage under `~/.local/share/containers` is skipped.
- `skill.locked-not-installed`: a `skills-lock.json` entry resolves beside the
  lock's own directory, so a lock inside a worktree or dot-directory finds its
  skills.
- `skill.broken-reference`: a reference into a sibling skill named earlier in
  the same sentence resolves there, also across a line wrap; under `--global`
  a Claude skill's reference also resolves against the repo that owns its
  `.claude/skills`.
- `claude.agent.invalid-name` follows the current sub-agents page: an error
  only for an empty name, a name over 256 characters, or one containing `:`.
  Digits, capitals and spaces are accepted.
- `copilot.hook.unknown-event`: a PascalCase twin of a documented camelCase
  event (for example `Notification`) is a `warning` that names the documented
  spelling.
- `windsurf.rule.missing-trigger` is `info`. Under `--global`, plugin caches,
  marketplaces, backups and installed-plugin copies are skipped for Windsurf
  rules, `budget.*` and `scan.truncated`.

## 2.0.0 — 2026-11-12

Breaking for configs that still name the 0.7 rule ids or the old threshold
keys. `ignoreRules`, `ignoreFindings`, and `explain` accept only the printed
ids (`claude.hook.missing-script`, not `hook.missing-script`).
`thresholds.skillDescriptionBytes` and `thresholds.skills` are rejected; the
listing budget is `thresholds.skillListingChars`. **143 checks**, **647 tests**.

- Kiro agents: `.kiro/agents/**/*.json` and `*.md` on the ancestor walk, and
  `~/.kiro/agents/` under `--global`. The name is the path relative to that
  directory, without the extension. A nearer workspace file shadows a farther
  workspace file and a global file with the same name. No field is required.
  No new rule id. A `.json` and a `.md` with the same stem in one directory
  are both kept.
- Antigravity rules and skills. Workspace `GEMINI.md` and `.agents/GEMINI.md`,
  one level of `.agents/rules/*.md` and legacy `.agent/rules/*.md`, and
  `.agents/rules.json` as shape only (`inherits` and `entries` paths are not
  opened). `--global` adds `~/.gemini/AGENTS.md`, `~/.gemini/GEMINI.md`,
  `~/.gemini/config/AGENTS.md`, `~/.gemini/config/GEMINI.md`,
  `~/.gemini/config/rules/*.md`, and `~/.gemini/config/skills/`. Workspace
  `AGENTS.md` stays the portable policy file, so the 24,000-byte check does
  not apply to it. The byte check counts the raw file, before
  `@[label](path)` expansion. The 20,000-token aggregate is not checked.
  Plugin rules and plugin skills stay unread, as do
  `~/.gemini/antigravity-cli/skills/`, `~/.gemini/skills/`, and
  `~/.gemini/antigravity/skills/`. Global skills use the Agent Skills
  contract. New: `antigravity.rule.missing-trigger`,
  `antigravity.rule.invalid-trigger`,
  `antigravity.rule.missing-description`, `antigravity.rule.missing-globs`,
  `antigravity.rule.too-large`.
- Antigravity hooks: `.agents/hooks.json` on the ancestor walk, and
  `~/.gemini/config/hooks.json` under `--global`. The file maps hook names to
  definitions. Direct handlers and matcher groups are both valid. `enabled:
  false` skips a definition. `type` defaults to `command`. Six events.
  Plugin hooks stay unread. New: `antigravity.hook.unknown-event`,
  `antigravity.hook.missing-script`, `antigravity.hook.invalid-group`,
  `antigravity.hook.command-without-command`,
  `antigravity.hook.unknown-handler-type`.
- Codex hooks: project `.codex/hooks.json` and inline `[hooks]` in
  `.codex/config.toml`, plus the same two files under `$CODEX_HOME` or
  `~/.codex` with `--global`. Both files in a layer are inventoried. Fourteen
  events. `command` and `mcp_tool` run; `prompt` and `agent` are parsed but
  skipped; `SessionEnd` does not run `mcp_tool`. SessionEnd and Interrupt
  timeouts must be 1–3 seconds. Other events are not timeout-checked.
  Plugins, `requirements.toml`, and the trust gate stay unread. New:
  `codex.hook.unknown-event`, `codex.hook.missing-script`,
  `codex.hook.invalid-group`, `codex.hook.command-without-command`,
  `codex.hook.mcp-tool-without-server-or-tool`,
  `codex.hook.unknown-handler-type`, `codex.hook.incompatible-handler`,
  `codex.hook.timeout-out-of-bounds`.
- Cursor user MCP under `--global`: `~/.cursor/mcp.json` uses the same
  `cursor-json` profile as the project file. A missing `version` is not a
  finding.
- Kiro hook triggers `SessionEnd`, `PreCompact`, and `PostCompact`, quoted
  on the types page (2026-11-12). `PreTaskExec` and `PostTaskExec` stay:
  that table still lists Pre/Post Task Execution and does not quote a
  replacement token.
- `CLAUDE_CONFIG_DIR` also relocates `~/.claude.json` to
  `$CLAUDE_CONFIG_DIR/.claude.json` under `--global`. Unset, the file stays
  `~/.claude.json`.
- Devin CLI, beside the legacy Windsurf contract: `.devin/hooks.v1.json`
  and `"hooks"` in `.devin/config.json` / `config.local.json` (user
  `~/.config/devin/config.json` under `--global`); MCP
  `.devin/mcp_config.json`, `.devin/mcp_config.local.json`, and a
  `mcpServers` key still sitting in those config files. Launch is `command`
  or `url` (`sse` is a valid transport, not a check). Skills:
  `.devin/skills` and `--global` `~/.config/devin/skills`. New:
  `devin.hook.unknown-event`, `devin.hook.missing-script`,
  `devin.hook.invalid-group`, `devin.hook.command-without-command`,
  `devin.hook.prompt-without-prompt`, `devin.hook.unknown-handler-type`,
  `devin.mcp.no-launch`. `.windsurf/hooks.json` and
  `~/.codeium/windsurf/mcp_config.json` stay the Cascade contract.
  `.claude/settings.json` stays Claude.
- Antigravity MCP: `url` is an alias of `serverUrl`. `httpUrl` alone is
  still `antigravity.mcp.no-launch`.
- Copilot portable user MCP under `--global`: `$COPILOT_HOME/mcp-config.json`
  or `~/.copilot/mcp-config.json` (`mcpServers`, `command` or `url`),
  reported as `vscode.mcp.no-launch`. `.vscode/mcp.json` stays the `servers`
  file. Legacy Local hooks stay the eight PascalCase command-only events;
  `version: 1` stays Copilot.

- Kiro hooks (`.kiro/hooks/*.json`, `--global` `~/.kiro/hooks/`) on their
  own profile: 13 PascalCase triggers, `command` /
  `agent` actions, array-of-hooks files. New: `kiro.hook.unknown-event`,
  `kiro.hook.missing-script`, `kiro.hook.command-without-command`,
  `kiro.hook.prompt-without-prompt`, `kiro.hook.unknown-handler-type`,
  `kiro.hook.invalid-group`. Agents are inventoried on their own walk
  (above). Skills: `.kiro/skills` as Agent Skills.
- Cline / Roo / Kilo / Junie skill directories (`.cline/skills`,
  `.roo/skills`, `.kilo/skills`, `.junie/skills`, plus `--global` home
  copies). Junie does not require `description` and does not require
  `name` to match the folder. Cline hooks and Cline agents stay unread.
- VS Code `.github/agents/*.agent.md` frontmatter hooks parse as
  vscode-native. Marketplace plugin `hooks.json` stays unread.
- `--global` Cursor `~/.cursor/hooks.json`, Gemini
  `~/.gemini/settings.json` (hooks and MCP together), and Antigravity
  `~/.gemini/config/mcp_config.json`. Credential siblings are never
  opened. Copilot-consumed `.claude/settings.json` stays Claude.
- Spec provenance: VS Code hooks-reference, geminicli.com (GitHub MCP
  page kept for the underscore warning), both OpenCode MCP URLs.

- Claude user `~/.claude/settings.json` hooks under `--global` /
  `includeGlobal`. Same Claude schema as project settings;
  `${CLAUDE_PROJECT_DIR}` resolves against the scanned project. Same-event
  user and project hooks coexist. Managed policy and marketplace plugins
  stay unread.
- Claude user `~/.claude.json` MCP under `--global` / `includeGlobal`:
  top-level `mcpServers` (user) and matching
  `projects.<scanned-path>.mcpServers` (local). Absent keys are not
  `config.unreadable`. Same-name project, user, and local servers are
  all inventoried. Other projects' local servers stay unread.
- Claude `--global` user agents, `CLAUDE.md`, rules, and commands
  (`$CLAUDE_CONFIG_DIR` or `~/.claude`). `CLAUDE_CONFIG_DIR` relocates
  that directory; `~/.claude.json` stays in the home directory.
- Project `.claude/commands/*.md` inventoried as Claude slash commands;
  frontmatter hooks use the skill source. In-tree plugin `skills/`,
  root `SKILL.md`, `agents/` (no frontmatter hooks), `commands/`, and
  `.mcp.json` (`claude-json`). Marketplace plugins stay unread.
- Gemini CLI hooks: the `hooks` object in project `.gemini/settings.json`,
  the same file the MCP scan already opens. Nested `{ matcher?, sequential?,
  hooks: [...] }` groups, required `type` whose only documented value is
  `command`, and `$GEMINI_PROJECT_DIR` script resolution. Eleven events
  (`SessionStart`, `SessionEnd`, `BeforeAgent`, `AfterAgent`, `BeforeModel`,
  `AfterModel`, `BeforeToolSelection`, `BeforeTool`, `AfterTool`,
  `PreCompress`, `Notification`) on their own profile — Claude's names are
  never accepted here, and Gemini's are never validated against Claude's.
  New: `gemini.hook.unknown-event`, `gemini.hook.missing-script`,
  `gemini.hook.invalid-group`, `gemini.hook.command-without-command`,
  `gemini.hook.unknown-handler-type`. User `~/.gemini/settings.json` is
  opened under `--global` together with that file's MCP servers.
  `/etc/gemini-cli/settings.json` and extension hooks stay unread.
- Cursor hooks: project `.cursor/hooks.json`. Flat arrays, not Claude groups;
  `command` required on every entry, `type` optional and defaulting to
  `command` (`command` / `prompt`), scripts resolved against the project root
  as the page documents. Twenty-one camelCase events across agent, Tab, and
  app-lifecycle families. New: `cursor.hook.unknown-event`,
  `cursor.hook.missing-script`, `cursor.hook.command-without-command`,
  `cursor.hook.unknown-handler-type`. User `~/.cursor/hooks.json` is opened
  under `--global`. MDM paths and dashboard-synced team hooks stay unread.
- `spec:check` now diffs the Gemini, Cursor, and Kiro event sets against
  their live pages, and those pages are tracked by content hash.
- Every finding now says where its rule comes from. `StructuralCheck` gains a
  required `source`: either `{ kind: "spec", url, capture }` naming the vendor
  page and the `docs/spec` file holding the verbatim quote, or
  `{ kind: "derived", detail }` stating plainly that no vendor page asserts it.
  Required, so a new rule that cannot say where it came from does not compile.
  `make()` copies it, with `provenance` and `lastVerified`, onto every finding.
  - Default report: one dim line per rule group —
    `spec-required · cursor.com/docs/hooks · read 2026-09-03`, or
    `internal-consistency · no vendor page · agentscan inference`.
  - `explain`: adds `provenance:`, the full `source:` URL, and `capture:`.
  - `--json`: three new keys per finding (`provenance`, `source`,
    `lastVerified`). Additive; no key renamed or removed.
  - `--output prompt`: a `Source:` bullet, so a fixing agent can read the page
    before editing the config the rule is about.
  - `agentscan rules` gains provenance and source columns and a `--json` flag
    (it previously accepted no flags at all).
- All 28 pages cited by a rule are already in `SPEC_SURFACES`, so every source
  a user sees is re-fetched and hash-compared by `bun run spec:check`. A test
  enforces it, along with: every capture file exists, the capture names the
  rule, `lastVerified` matches the capture's `**Read:**` date, and a
  `spec-required` rule may not claim it has no source.
- `bun run readme:rules` generates the README rule table from the registry;
  a test fails the build when it drifts. This recovers the three
  `windsurf.hook.*` rows the hand-maintained table had been missing since #13,
  and the check count is now asserted against the registry in the three README
  places it is written by hand. `site/lib/site.ts` deliberately stays at the
  published release's count; the test only forbids the site advertising more
  checks than the registry holds.

### Removed

- `ignoreRules`, `ignoreFindings`, and `explain` no longer accept 0.7 rule
  ids (`hook.missing-script`, `skill.missing-frontmatter`, and the rest of
  that set). Use the id the finding prints (`claude.hook.missing-script`).
- `thresholds.skillDescriptionBytes` and `thresholds.skills` are rejected.
  The listing budget key is `thresholds.skillListingChars`.
- The README "Catches" column is the registry description. `bun run
  readme:rules` no longer keeps a second, hand-written sentence.

### Changed

- An explicit `--config <path>` that does not exist now exits 2 with
  `config file not found: <path>` instead of silently scanning with defaults.
  A missing implicit `.agentscanrc.json` still means defaults. A config that
  parses as JSON but breaks the schema exits 2 with
  `Invalid config at <path>: <key>: <problem>` instead of a raw zod dump.

### Fixed

- 54 rules recorded a `lastVerified` older than the `**Read:**` date of the
  capture they rest on: the 2026-09-03 re-read of those pages never reached the
  registry. Synced, with a test that keeps the two in step.
- Three `tests/unit/codex-mcp.test.ts` cases failed on any machine with
  `CODEX_HOME` exported: they mock `os.homedir()`, but `codexHomeDir()`
  correctly prefers the env override. A `tests/helpers/env.ts` preload clears
  `CODEX_HOME`, `GROK_HOME`, `CLAUDE_CONFIG_DIR`, and `COPILOT_HOME` for the
  whole suite; the tests that need one still set and restore it themselves.

## 1.4.0 — 2026-09-02

Closes two coverage gaps left after the 2026-09-02 re-verification, then
ships everything that sat in Unreleased: the seven false-positive
corrections, plan 038 content hashes and verbatim fixtures, and #13
Windsurf Cascade hooks / skills. **103 checks**, **532 tests**.

### Added

- Copilot CLI inline `hooks` in `.github/copilot/settings.json` and
  `.github/copilot/settings.local.json` (always `copilot-cli`, source
  `copilot-settings`). User `$COPILOT_HOME/settings.json` or
  `~/.copilot/settings.json` under `--global`. Same-event hooks from
  settings and `.github/hooks` coexist. `$COPILOT_HOME` is honored for
  user hook files too. `.claude/settings.json` stays on the Claude
  profile. Policy and plugin hook files stay unread.
- `mcp.literal-credential` (security, warning): secret-named string values
  under MCP `headers`, `http_headers`, or `auth` that are not
  interpolation. Field paths only; values never echoed. Grok `{{var}}`,
  Gemini `%VAR%`, and the existing `${VAR}` / `${env:}` / `${input:}`
  forms are interpolation. Token-shaped literals still fire
  `security.hardcoded-secret` first.

- `bun run spec:check` hashes the prose of every source page in
  `scripts/spec-surfaces.ts` (35 unique URLs) and compares against
  `scripts/spec-hashes.json`; a changed page is reported as drift with the
  recorded date and URL. `bun run spec:record` rewrites the baseline after a
  human has re-read the page. Page text is never stored. GitHub blob URLs are
  fetched as raw files. Offline tests cover normalisation, hashing, and the
  baseline file's shape.
- Conformance fixtures carry the vendors' own examples verbatim: Claude
  `type: "http"` / `"streamable-http"` MCP entries and the five documented
  hook handler examples (command exec form, http, mcp_tool, prompt, agent);
  Copilot CLI `exec`, `http`, `prompt`, and the PascalCase lifecycle names;
  Gemini `httpUrl`, SSE `url`, and `%VAR_NAME%` env; the Command Code agents
  page's full frontmatter example; the Agent Skills optional-fields example
  with its referenced files; the VS Code OS-override example with its scripts.
  With the pre-fix checks these fixtures fail on `claude-json`,
  `copilot-hooks`, and `gemini-json`.
- The conformance test pins a minimum fact count per fixture, so a discovery
  regression that silently drops a file cannot keep a fixture green.

### Fixed

- `commandcode.mcp.invalid-transport` no longer fires on `"type":
  "streamable-http"` in a shared `.mcp.json` — Claude Code documents it as an
  alias for `http`. It also no longer fires on `sse` in Command Code-only
  files, which the Command Code MCP page names as a transport it connects to
  (skip, not a claim of support).
- `agent-skills.skill.invalid-name` accepts lowercase letters from any script
  (`résumé-builder`), matching the spec's "unicode lowercase alphanumeric" and
  the `skills-ref` reference validator. Uppercase, underscores, spaces, and
  hyphen placement are still rejected.
- `copilot.hook.command-without-command` accepts the documented `exec` (+
  `args`) form as a complete command handler; `exec` paths are existence-
  checked like any other launch.
- `copilot.hook.unknown-event` accepts the PascalCase spellings the Copilot
  reference documents for Copilot-only events in `version: 1` files:
  `SessionEnd`, `PostToolUseFailure`, `ErrorOccurred`, `PermissionRequest`.
  Native VS Code files still reject them.
- `mcp.literal-env` treats Gemini CLI's documented Windows `%VAR_NAME%` form as
  interpolation, not a literal secret.
- `commandcode.agent.invalid-permission-mode` accepts `inherit`, the value the
  agents page lists as the field's default.

### Changed

- All `docs/spec/*.md` captures whose source page was re-read carry
  `**Read:** 2026-09-02`; `scripts/spec-surfaces.ts` and the registry's
  `lastVerified` match. Six discovery-only surfaces that were not re-opened
  keep their earlier date.
- `bun run spec:check` now also diffs the Copilot PascalCase aliases against
  the live page, and exits 1 when any source page's content hash has moved.
- New captured lines: Claude hook `args` exec form and `${CLAUDE_PLUGIN_DATA}`;
  Claude sub-agent skip list; VS Code agent-scoped and plugin hook locations;
  Command Code `reasoningEffort` (documented, invalid values fall back and
  load — no check); Antigravity "legacy fields like `url` or `httpUrl` are not
  supported"; Continue `uses:` cited from the config reference.

### From #13 — true findings and Windsurf Cascade hooks / skills

- `.agentscan-root` now stops walk-up, so a dirty `/tmp/.git` cannot become the
  scan root for fixtures or nested checkouts.
- Fenced `SKILL.md` examples: a bundled path on the second line of a code
  fence is not `skill.broken-reference`.
- Unclosed YAML `---` is `config.unreadable`, not `*.skill.missing-frontmatter`.
- Invalid Windsurf rule YAML is not `windsurf.rule.missing-trigger`.
- `node .` / `"."` is not a missing hook script or MCP command.
- Skill-directory symlinks that leave the scan root are not inventoried.
- `--global` copy names Copilot hooks and Windsurf user files; Action
  `bun-version` defaults to `1.4.0` (CI pin).
- Windsurf Cascade hooks: `.windsurf/hooks.json` and `--global`
  `~/.codeium/windsurf/hooks.json`. 12 snake_case events; `command` /
  `powershell`; `windsurf.hook.unknown-event`, `missing-script`,
  `command-without-command`.
- Windsurf Cascade skills: `.windsurf/skills` and `--global`
  `~/.codeium/windsurf/skills`. Agent Skills contract (page cites
  agentskills.io). System skill dirs unread.

## 1.3.0 — 2026-08-31

Native Windsurf / Cascade coverage against 2026-08-31 official docs.
**99 checks**, **457 tests**.

### Added

- Spec captures `docs/spec/windsurf-rules.md`, `windsurf-agents-md.md`,
  `windsurf-mcp.md`.
- Workspace rules: `.devin/rules/*.md` (preferred), `.windsurf/rules/*.md`
  (fallback), subdirectory-scoped trees, legacy `.windsurfrules`.
  `.devin` is a scan-root signal.
- Character budgets: `windsurf.rule.too-large` (12,000) and
  `windsurf.rule.global-too-large` (6,000). Never `cursor.rule.too-large`.
- `windsurf.rule.missing-trigger` on workspace `.devin` / `.windsurf` rules
  that omit frontmatter `trigger`. Not on `.windsurfrules`,
  `global_rules.md`, or `AGENTS.md`.
- Portable lowercase `agents.md` (same `sourceProvider: unknown` as
  `AGENTS.md`).
- `--global` Cascade MCP at `~/.codeium/windsurf/mcp_config.json`
  (`windsurf-json`). Launch is `command` or `serverUrl` or `url`.
  `windsurf.mcp.no-launch` when none are set. Never
  `claude.mcp.url-without-type`.
- `--global` `~/.codeium/windsurf/memories/global_rules.md` only. Other
  files in that memories directory stay unread.

### Unread (intentional)

- Devin Local CLI MCP (no published path).
- Auto-generated memories other than `global_rules.md`.
- System / enterprise rule directories.
- Project MCP (none quoted).
- Marketplace, admin allowlists, OAuth stores.

## 1.2.1 — 2026-08-31

Codex user MCP under `--global`. **95 checks**, **441 tests**.

### Added

- `$CODEX_HOME/config.toml` (default `~/.codex/config.toml`) is opened only
  with `--global`. Same `codex-toml` shape as project `.codex/config.toml`.
- Same-name user and project servers both stay in the inventory. The
  published page does not quote a replace-entirely rule, so this scanner
  does not invent `codexEffective`.
- Spec recapture `docs/spec/codex-mcp.md` (user path, `CODEX_HOME`, unread
  system / managed / requirements / profiles / plugins / trust / `auth.json`).

### Unread (intentional)

- System `/etc/codex/config.toml`, managed preferences, `requirements.toml`,
  profile files, plugin MCP, `trust_level`.
- User-file `project_doc_*` knobs.
- Claude global settings; Command Code `projects/{slug}/mcp.json`.

## 1.2.0 — 2026-08-31

Native Grok Build provider against 2026-08-31 official docs. **95 checks**,
**435 tests**. Compatibility with Claude or Cursor is not schema identity.

### Added

- Spec captures `docs/spec/grok-mcp.md`, `grok-hooks.md`, `grok-skills.md`,
  `grok-rules.md`, `grok-agents.md`.
- Profiles: `grok-toml` MCP, `grok` hook and skill schemas.
  `inferHookSchemaProfile("grok")` is `"grok"`, not `"claude"`.
- Project `.grok/config.toml` walk-up (cwd → scan boundary). User
  `$GROK_HOME/config.toml` or `~/.grok/config.toml` under `--global`.
  Same-name project replaces user; closer project file wins.
  `grok.mcp.no-launch` when neither `command` nor `url` is set. Never
  `claude.mcp.url-without-type` on `grok-toml`.
- `.grok/hooks/*.json` and user hooks under `--global`. Fourteen events;
  handlers `command` / `http`. Copilot `version: 1` remap is not applied.
- `.grok/skills` (and user skills under `--global`). Frontmatter required;
  `name` / `description` optional. Agent Skills directory-match and Claude
  listing-budget checks do not run.
- `.grok/rules/*.md` with no size cap. `Agents.md` and `AGENT.md` as Grok
  instruction files beside `AGENTS.md`.
- Conformance fixture `tests/fixtures/conformance/grok-toml/`.
- `spec:check` drifts Grok hook event names against the live hooks page.

### Unread (intentional)

- Managed / requirements TOML, plugins, marketplaces, personas, LSP,
  `sandbox.toml`, `pager.toml`.
- `[skills] paths` (no quoted resolution base).
- `.grok/agents/` (directory named, no filename pattern).
- Claude / Cursor / `.mcp.json` as Grok-consumed.
- `.gitignore` skip for instruction files.
- Credential files (`auth.json`, `mcp_credentials.json`).

## 1.1.0 — 2026-08-31

Native Command Code provider, then a correctness pass over every registered
check against 2026-08-31 official docs. Includes 1.0.1. **87 checks**, **420
tests**.

### Added

- Hook schema profiles: `claude` | `vscode-native` | `copilot-cli` |
  `commandcode`. `.github/hooks` with `version: 1` is Copilot CLI.
- Claude hook schema: required `type` (not inferred from `command`/`url`);
  `mcp_tool` needs `server` + `tool`; `prompt`/`agent` need `prompt`;
  documented event/handler compatibility; nested matcher groups only.
- Copilot CLI: camelCase events mapped onto VS Code names; `bash` /
  `powershell` / `command`; `cwd`; `timeoutSec` then `timeout`. Prompt
  hooks only on `sessionStart`. User `~/.copilot/hooks` under `--global`.
- Agent Skills optional constrained fields: `compatibility` 1..500,
  `metadata` map<string,string>, `allowed-tools` string. Info for
  `SKILL.md` >500 lines. File references resolve from the skill root only.
- Claude skill listing budget: 1% context window, 8000-character fallback,
  per-entry cap 1536, listing text is description (or first markdown
  paragraph) plus `when_to_use`. First paragraph satisfies missing
  description.
- OpenCode V2: local `command` must be an argv array
  (`opencode.mcp.command-not-array`).
- Continue standalone YAML blocks require `name` / `version` / `schema`
  (`continue.mcp.missing-block-metadata`). Copied JSON is not checked.
- Gemini underscore alias warning (`gemini.mcp.underscore-alias`).
- Claude reserved MCP names including `workspace`
  (`claude.mcp.reserved-name`).
- Codex chain knobs: `AGENTS.override.md` > `AGENTS.md` >
  `project_doc_fallback_filenames`; one file per directory; root→cwd;
  `project_doc_max_bytes`; `project_root_markers`.
- Coverage matrix uses five dimensions (project discovery, global
  discovery, schema, precedence, conformance) instead of `full` /
  `partial`.
- Conformance fixture `tests/fixtures/conformance/copilot-hooks/`.
- Spec capture `docs/spec/copilot-hooks.md`. Alias
  `claude.hook.mcp-tool-without-name` →
  `claude.hook.mcp-tool-without-server-or-tool`.

### Changed

- Nested `<dir>/.commandcode/AGENTS.md` is Command Code memory when that
  directory has no `AGENTS.md` (official memory table).
- Native VS Code remains command-only with its documented eight events.
  `vscode.hook.http-without-url` and `vscode.hook.mcp-tool-without-name`
  are removed.
- Claude agent names: lowercase letters and hyphens (no digits); filename
  is not compared to `name`.
- `skill.description-budget` provenance is vendor-recommendation, not a
  16000-byte heuristic.

### Added (Command Code provider)

- Provider `commandcode` from official pages under `docs/spec/commandcode-*.md`
  (read 2026-08-31). Unknown stays skip: no invented local-project MCP slug,
  no bundled-skill scan, no `--skill` flags, no model-id list, no mods
  execution.
- Skills: `.commandcode/skills` only at the Command Code project root
  (Agent Skills contract), `.agents/skills` walk-up (max 10 hops from cwd,
  stopping at home), extra dirs from the highest-precedence settings
  `skills` array (replace, not merge; relative paths resolve against the git
  root). User `~/.commandcode/skills` and `~/.agents/skills` under
  `--global`.
- Memory: per directory, first existing of `AGENTS.md` or
  `.commandcode/AGENTS.md` (project and nested). User
  `~/.commandcode/AGENTS.md` under `--global`. Unresolved `@path` is not a
  hard error. Codex's instruction chain excludes `.commandcode/AGENTS.md`.
- Agents: `<project>/.commandcode/agents/*.md` at the Command Code project
  root only (git root, or cwd outside a git repo); filename supplies
  `name`; no `claude.agent.*` on these files. Checks:
  `commandcode.agent.reserved-name` (`explore` / `plan` / `review` /
  `general`), `invalid-permission-mode`, `invalid-field-type` covering every
  documented custom-agent typed field (`reasoningEffort` is not one of them).
  `maxTurns` must be a positive integer.
- Hooks: four events (`PreToolUse`, `PostToolUse`, `Stop`, `SessionStart`);
  nested `hooks` array required; `type` must be the string `"command"`;
  `command` must be a string (not an argv array); `matcher` must be a string
  when present. Timeout 0–600. A matcher on `Stop` / `SessionStart` is
  runtime-dead, not a schema error. Project and user hooks for the same event
  coexist; only an exact duplicate command string is deduplicated (project
  wins). `settings.local.json` follows settings merge (an event array
  replaces the project array for that event). `COMMANDCODE_PROJECT_DIR` and
  `COMMANDCODE_CWD` expand against the Command Code project root.
- Settings: Command Code project root is the git root (a child `.cursor`
  does not hide `<git-root>/.commandcode/`). `model` inventoried, not
  validated. Inline `mcp.servers` (array or object map; unnamed array items
  are inventory-only). User `~/.commandcode/mcp.json` under `--global`.
  Spec/runtime checks skip shadowed lower-precedence definitions; security
  checks still inspect every readable MCP file.
- Slash commands: inventory `.commandcode/commands` at the project root and
  the user dir — no required-field checks.
- Mods: inventory `mods.paths` — never execute or import TypeScript.
- Conformance fixture `tests/fixtures/conformance/commandcode/`.
- `spec:check` tracks captured surfaces and diffs Claude, VS Code, Copilot
  CLI, and Command Code hook events against live pages.

### Also changed

- Default `skillPaths` includes `.commandcode/skills`.
- `--global` / `includeGlobal` also scans `~/.commandcode/skills`,
  `~/.agents/skills`, user Command Code agents, MCP, memory, Copilot user
  hooks, and Codex global AGENTS files.
- Shared `.mcp.json` is `mcp-json`, not Claude-only.

## 1.0.1 — 2026-08-31

Shared `.mcp.json` is not Claude-only. Command Code writes it for `--scope
project` with `transport` (and `type` as an alias). A Claude-keyed
`url`-without-`type` check on that path is a false positive on valid
Command Code HTTP config.

### Fixed

- `.mcp.json` uses schema profile `mcp-json`, `consumedBy: ["claude",
  "commandcode"]`, `sourceProvider: "unknown"`. `.claude/mcp.json` and
  project `mcp.json` stay `claude-json`.
- Parse `transport` first; `type` is an alias. Store which field was
  present.
- `claude.mcp.url-without-type` on `mcp-json` fires only when `url` is set
  and transport is unset. On `claude-json` it still fires when the field is
  `transport` or missing. `{ "transport": "http", "url": "…" }` does not
  emit this.
- Command Code transport defects on `mcp-json` and `commandcode-json`:
  `commandcode.mcp.invalid-transport`, `http-without-url`,
  `stdio-without-command`. Valid transports are `http` and `stdio`. Claude
  `sse` / `ws` on shared `.mcp.json` is not a Command Code invalid-transport.
- Empty launch on `mcp-json` still emits `claude.mcp.no-launch` (both
  consumers need a launch field). `commandcode-json` empty launch emits
  `commandcode.mcp.no-launch`.
- `looksLikeServerEntry` recognises `transport`. Absolute MCP paths under
  `--global` are not joined as relative.

### Security

- Never open `~/.commandcode/auth.json` or `mcp-tokens.json`.
- Local `~/.commandcode/projects/{project}/mcp.json` is unread: the slug
  encoding is unpublished. Prefer skip over inventing it.

## 1.0.0 — 2026-08-30

First stable release. 59 checks, 345 tests. The coverage matrix in the
README is the honesty contract: `full` only where discovery, spec-required
fields, and a conformance fixture (or equivalent tests) all exist.

### Added

- Portable Agent Skills required fields (`name`, `description`, directory
  match) for `.agents/skills`, nested Cursor `.cursor/skills`, and
  `.codex/skills`.
- Path-keyed MCP parsers: VS Code `servers`, Cursor, Antigravity
  `serverUrl`, Codex TOML, Gemini `command` / `url` / `httpUrl`, OpenCode
  V1 and V2, Continue `config.yaml` plus `.continue/mcpServers/*`.
- Nested / walk-up `AGENTS.md` with nearest-wins; Codex instruction budget
  uses the effective per-directory file and `project_doc_max_bytes`.
- Walk-up `.claude/agents`; VS Code `.github/agents` without Claude
  missing-name errors.
- VS Code `.github/hooks/*.json` (eight events) and per-provider hook
  event sets.
- Cursor `.cursor/rules/**/*.mdc` 500-line recommendation
  (`cursor.rule.too-large`, info). Claude rules are inventoried only.
- Official-shaped fixtures under `tests/fixtures/conformance/`.
- `spec:check` tracks 21 captured surfaces, not only Claude hook events.
- Launch `cwd` and `windows` / `linux` / `osx` overrides on hooks and MCP.
- GitHub Action pin `@v1`.

### Changed

- Product copy describes what 1.0.0 actually implements. Heuristics stay
  at `info` and are labeled in the registry.
- `--global` also scans `~/.codex/skills` under the Agent Skills contract.
- In a monorepo, each `skills-lock.json` governs only the skills under
  its directory (nearest lock wins).

### Fixed

- Nested `SKILL.md` trees are one skill, not a missing-md folder.
- Codex instruction chain: at most one file per directory; honour
  `project_doc_max_bytes`.
- Interpreter argv (`node script.js`), MCP `command` arrays, and OS
  overrides are path-checked. `--` inline code (`node -e`) is not a path.
- JSONC (comments and trailing commas) parses via `jsonc-parser`; the
  published bundle imports the ESM entry so Node can load `dist/cli.js`.
- Scan boundary stays at Git/workspace. A child `.cursor` does not hide
  parent Claude or Codex.
- `uses:` is a launch only on Continue. Other profiles treat a uses-only
  entry as non-launchable.
- OpenCode V2 requires `type` plus the matching launch field. V1
  enabled-only overrides that inherit externally do not emit a hard error.
- Windows drive / UNC cwd values and OS-specific script paths
  (`scripts\format.ps1`) are not joined as POSIX relative paths when the
  scanner runs on Linux or macOS. Those launches are inventoried;
  `scriptExists` / `commandExists` stay unset. Host-matching and
  platform-neutral launches stay fully checked. `C:foo` is unresolved,
  not absolute.
- Old 0.7 rule ids still work in `ignoreRules` and `explain`.

## 0.8.0 — 2026-08-30

Honesty pass after the multi-provider audit. 38 checks, 267 tests.

### Added

- Agent Skills profile on `.agents/skills` (required `name` /
  `description`).
- MCP profile parsers for VS Code `.vscode/mcp.json` (`servers`), Cursor
  `.cursor/mcp.json`, Antigravity `serverUrl`, and Codex
  `[mcp_servers.*]` TOML.
- Nearest-signal project root: a child `.cursor` / `.claude` wins over a
  parent `package.json`.
- Provenance on every registry entry (`spec-required`,
  `vendor-recommendation`, `security`, `internal-consistency`,
  `heuristic`).
- First coverage matrix (full / partial / none) for the surfaces this
  version actually implemented.

### Changed

- Claude check ids are namespaced (`claude.hook.missing-script`, …).
  `ignoreRules` and `explain` accept the old 0.7 ids as aliases.
- README no longer claims every check is spec-sourced or that there are
  no heuristics. Size opinions and installer policy stay at `info`.
- `budget.claude-md` quotes the official “target under 200 lines”
  recommendation instead of an unsourced 150–200 / 50-token story.

## 0.7.0 — 2026-08-24

27 checks, 250 tests.

### Added

- Hooks from in-tree plugin `hooks/hooks.json` and from skill / subagent
  frontmatter, not only the two settings files.
  `${CLAUDE_PLUGIN_ROOT}` expands only for a plugin-sourced hook.

### Changed

- `engines.bun` is `>=1.4.0`. The repo ships the text `bun.lock`
  (lockfileVersion 1); Bun 1.1 wrote `bun.lockb` and cannot read it, so
  the old `>=1.1.0` floor was false. `engines.node` stays `>=20.11.0`.
- CI pins Bun; `Bun.YAML` is rejected in favour of the `yaml` package.

## 0.6.0 — 2026-08-24

Stop reporting valid config as broken. 27 checks, 235 tests.

### Added

- `scan.truncated` (info): a file past the 64 KB skill or 100 KB policy
  cap is parsed from its prefix. The finding is about this scanner’s
  reach, not about the file being invalid.

### Changed

- `skill.duplicate-description` and `skill.description-budget` group by
  the directory that owns the skill, so two apps in a monorepo no longer
  look like a collision.
- `agent.invalid-name` drops from error to warning. The subagent
  reference specifies the name format but documents a load failure only
  for `:`.
- `--verbose` prints each finding’s id so the value `explain` and
  `ignoreFindings` take can be copied out of the report.

### Fixed

- A `SKILL.md` over the scan cap is no longer `config.unreadable` at
  error. Claude Code still loads that file; the frontmatter sits in the
  first 300 bytes.
- The Action’s `GITHUB_OUTPUT` heredoc delimiter is randomised.

Measured on the three projects that reproduced the defects: touchagency
0 → 34, kronstadt-ehs-2026 40 → 94, optimad 0 → 85.

## 0.5.0 — 2026-08-12

26 checks.

### Added

- `agentscan demo`: throwaway fixture with the killer missing-hook case,
  human report, then delete.
- Trees with agent config and no `package.json` are scannable.
- `mcp.command-missing`: path-like `command` values are compared to
  disk. Bare PATH binaries, shell compounds, and unresolved env vars
  are skipped.

### Changed

- Severity labels and neutral multi-event group headlines in the text
  report.
- Public check count synced to 26.

## 0.4.0 — 2026-08-09

Colour, a face, and a report that reads at a glance. 23 checks, 195
tests. [GitHub release](https://github.com/SimaAlexandru99/agentscan/releases/tag/v0.4.0).

### Added

- Terminal header with score, face, and bar. Piped output stays
  byte-identical to the uncoloured report. `--json`, `--output prompt`,
  and `--copy` are never coloured. `--no-color` and `NO_COLOR` are
  honoured.

### Changed

- The YAML rule engine is gone (709 lines, 9 info findings across 21
  projects, unused extension point). Its five rules are code, with
  byte-identical output.

## 0.3.0 — 2026-08-09

### Changed

- Repeated findings group: six dead hooks print one header with `×6`
  and one line per occurrence.
- Paths are shown relative to the scanned project.
- The score word (`broken`, …) comes from the same thresholds as the
  face and the colour, so they cannot disagree.

## 0.2.1 — 2026-08-09

### Changed

- Bare invocation (`npx @chimix/agentscan`) scans the current
  directory. The quick start shows findings instead of a usage screen.

## 0.2.0 — 2026-08-09

### Added

- Published `dist/cli.js` runs on Node 20.11+ as well as Bun. `npx
  @chimix/agentscan@latest` works without Bun installed. One bundled
  file, no install-time dependencies.

## 0.1.0 — 2026-08-09

First alpha. [GitHub release](https://github.com/SimaAlexandru99/agentscan/releases/tag/v0.1.0).
23 checks, each written against a published spec line in `docs/spec/`.

### Added

- Deterministic offline CLI: broken hooks, unlaunchable MCP, credentials
  pasted into config, skills that disagree with their lockfile.
- `check`, `--output prompt`, `--fail-on`, `--json`.
- Published score: `max(0, 100 - 10 × errors - 3 × warnings)`.
  Coverage-ratio scoring was built, measured, and rejected.
- Published as `@chimix/agentscan` — npm rejects the bare name as too
  close to an unrelated `agent-scan`. The command stays `agentscan`.

An earlier build reported 37 findings across 17 projects of which 25
were false, because two checks were written from observation. Both were
deleted before this release. Requires Bun for source development; `check`
never opens a socket and never writes the scanned tree.
