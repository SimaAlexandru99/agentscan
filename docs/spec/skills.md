# Skills — SKILL.md frontmatter

**Source:** https://code.claude.com/docs/en/skills
**Read:** 2026-12-02 — Confirmed optional native fields, allowed-tools and the context-proportional listing budget.
**Depends on it:** `claude.skill.missing-frontmatter`, `claude.skill.missing-description`,
`skill.description-budget`

## Structure

> Every skill needs a `SKILL.md` file with two parts: YAML frontmatter between
> `---` markers that tells Claude when to use the skill, and markdown content
> with the instructions Claude follows when the skill runs. **The directory name,
> or the frontmatter `name` when you set one, becomes the command you type**, and
> the `description` helps Claude decide when
> to load the skill automatically.

`SKILL.md` is required in a skill directory. Other files are optional:
templates, example outputs, scripts, reference documentation.

## Frontmatter fields

Quoted (2026-11-14): all fields are optional. Only `description` is recommended.

| Field | Required | Notes |
|-------|----------|-------|
| `name` | **No** | Command name shown in the `/` menu. Defaults to the directory name. |
| `description` | **Recommended** | What the skill does and when to use it. **If omitted, uses the first non-empty line of the markdown content.** Combined `description` and `when_to_use` is truncated at 1,536 characters in the skill listing. |
| `when_to_use` | No | Appended to `description` in the listing; counts toward the 1,536-character cap. |

`claude.skill.missing-description` fires only when frontmatter has no
`description` **and** there is no first markdown paragraph.

## Listing budget (not 16,000 bytes)

Quoted:

> The budget scales at 1% of the model's context window. […] To raise the
> budget, set the `skillListingBudgetFraction` setting […] or the
> `SLASH_COMMAND_TOOL_CHAR_BUDGET` environment variable to a fixed character
> count. […] each entry's combined text is capped at 1,536 characters
> regardless of budget. The cap is configurable with `skillListingMaxDescChars`.

agentscan cannot read the model's context window. The configurable fallback is
`thresholds.skillListingChars` (default **8000 characters**). Per-entry cap is
`thresholds.skillListingMaxDescChars` (default **1536**). Listing text is
`description` (or the first markdown paragraph) plus `when_to_use`.
Do not treat 16000 bytes as the runtime budget.

This is **not** applied to Agent Skills schema profiles. See
[thresholds.md](thresholds.md).

## Where the command name comes from

| Location | Command name from |
|----------|-------------------|
| `.claude/skills/<dir>/SKILL.md` | frontmatter `name` **or** the directory name (the page: "the frontmatter `name` when you set one") |
| Nested `.claude/skills/`, on a clash | subdirectory path, then the directory name |
| Plugin `skills/<dir>/SKILL.md` | frontmatter `name` **or** the directory name, namespaced by plugin |
| Plugin root `SKILL.md` | frontmatter `name`, falling back to the plugin directory name |
| `.claude/commands/<file>.md` | **the file name** (frontmatter `name` is ignored) |

## Command files

Quoted (read 2026-09-03):

> Custom commands have been merged into skills. A file at
> `.claude/commands/deploy.md` and a skill at `.claude/skills/deploy/SKILL.md`
> both create `/deploy` and work the same way.

> Command files: a Markdown file in `.claude/commands/` is the older format and
> still works. It supports the same frontmatter except `name` and `paths`. To
> find the name you type to invoke it, see How a skill gets its command name.

agentscan inventories walk-up `.claude/commands/*.md` as slash commands
(`sourceProvider: "claude"`). Frontmatter `hooks` use `source: "skill"`.
User `~/.claude/commands/` (or `$CLAUDE_CONFIG_DIR/commands`) is opened
only under `--global`. In-tree plugin `commands/` is the same flat-markdown
shape. Marketplace `~/.claude/plugins` stays unread.

## In-tree plugin skills

Quoted from the plugins reference (already cited in hook-sources.md):

> Skills live in the `skills/` directory. […] A plugin that ships exactly
> one skill can place `SKILL.md` directly at the plugin root.

agentscan reads those two layouts on in-tree plugin roots (a
`.claude-plugin/plugin.json` or a `hooks/hooks.json` scan-root plugin).
`sourceProvider` is `claude`.

## Two checks this killed

`skill.name-mismatch` enforced "frontmatter `name` must equal the directory
name". The 2026-08-31 page said the opposite: `name` was optional, a *display*
name, and the command came from the directory regardless. The 2026-11-14 page
says that in a personal or project skill directory the frontmatter `name` sets
the command shown in the `/` menu, so a difference is no longer clearly by design. **24 of 37 findings
across 17 projects, every one false.**

`skill.missing-name` enforced an optional field.

## The same trap, avoided once

Agent definitions under `.claude/agents/` were measured before a matching check
was written: 16 of 34 real files have a frontmatter `name` that differs from the
filename (`engineering-api-platform-engineer.md` declares
`name: API Platform Engineer`). The check was refused on that evidence. The
identical evidence sat in front of skills and the check shipped anyway — see
`plans/003` for the standing prohibition.

## File references

Claude native skills still try the skill directory first, then the repo root
(empirical two-base rule). Agent Skills references resolve from the skill root
only; see [agent-skills.md](agent-skills.md).
