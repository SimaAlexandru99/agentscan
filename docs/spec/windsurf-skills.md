# Windsurf / Cascade skills

**Source:** https://docs.devin.ai/desktop/devin-local/customizations
(moved from https://docs.devin.ai/desktop/cascade/skills, 2026-12-26)
**Also:** https://docs.devin.ai/cli/extensibility/skills/overview.md
**Read:** 2026-12-26
**Depends on it:** `agent-skills.skill.*`, `skill.missing-skill-md`,
`skill.broken-reference`

Quoted (Devin Local page):

> Skills use progressive disclosure: only the skill’s `name` and `description`
> are shown to the model by default.

The pages re-read on 2026-12-26 no longer link agentskills.io; the Devin CLI
skills overview says only "We support the `.agents` skills standards". Product
identity stays `windsurf`; the file schema is `agent-skills`, a choice of this
scanner. Do not apply Claude listing-budget
checks or Grok optional-name fallbacks.

CHANGED-MEANING (2026-11-14): the old "The Devin Local agent uses a different
skills format — unread" is no longer true. The live page says: "Because Devin
Local shares its agent harness with Devin CLI, every customization uses the
Devin CLI format and discovery". So Devin Local skills are read through the
Devin CLI rules (see [devin-hooks.md](devin-hooks.md) for the shared CLI
surface). Rules affected: `agent-skills.skill.*`, `skill.missing-skill-md`,
`skill.broken-reference`.

## Locations

| Scope | Path | Opened by agentscan |
|-------|------|---------------------|
| Workspace (primary) | `.devin/skills/<name>/SKILL.md` | yes, as `devin` |
| Workspace (legacy) | `.windsurf/skills/<name>/SKILL.md` (also read by Devin) | yes |
| Global (primary) | `~/.config/devin/skills/<name>/SKILL.md` (`%APPDATA%\devin\skills\` on Windows) | `--global` only, as `devin`; the Windows path is unread |
| Global (legacy) | `~/.codeium/windsurf/skills/<name>/SKILL.md` (`~/.codeium/<channel>/skills/` for windsurf, windsurf-next, windsurf-insiders) | `--global` only, the `windsurf` channel |
| System | CHANGED-MEANING 2026-11-14: `/etc/devin/skills/`, macOS `/Library/Application Support/Devin/skills/`, Windows `C:\ProgramData\Devin\skills\`, with `…/Windsurf/skills/` as a fallback only when the Devin location is missing (https://docs.devin.ai/desktop/controls.md) | unread |

Quoted (Devin Local page) on the workspace scope: "`.devin/skills/<name>/`
(`.agents/skills/` and the legacy `.windsurf/skills/` are also read)".

Quoted compatibility (Devin CLI skills overview; the older Cascade
page quote with `.claude/skills/` is no longer on the Devin pages):

> Devin CLI also reads skills that other tools keep in their own directories,
> such as `.claude/skills/`, `.github/skills/`, `.codex/skills/`, and
> `.kiro/skills/`. See Configuration Import for each tool's locations and how
> to turn one off.

Those directories stay with their own provider here.

## Frontmatter

Quoted fields (Devin Local page):

> **name**: Unique identifier for the skill (lowercase letters, numbers, and hyphens). Used to invoke it.
> **description**: Brief explanation shown to the model to help it decide when to invoke the skill. Be specific about what the skill does and when to use it.

Changed wording: the earlier "displayed in UI and used for @-mentions" is gone.
The live page says "Used to invoke it" and `/skill-name` invocation. Same
constraints, so no rule-meaning change. The page's example name is
`deploy-to-production`.

A readable `SKILL.md` with no `---` block is
`agent-skills.skill.missing-frontmatter`. Missing `name` / `description`
and the Agent Skills name contract (directory match, 64 / 1024, no
consecutive hyphens) come from [agent-skills.md](agent-skills.md), not from
this page.

## Staleness risk: HIGH
