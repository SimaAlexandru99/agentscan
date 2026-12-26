# Kilo Code skills

**Source:** https://kilo.ai/docs/customize/skills
**Read:** 2026-12-26
**Depends on it:** `agent-skills.skill.*` on `.kilo/skills`

Quoted locations: `~/.kilo/skills/` (global), `.kilo/skills/` (project).
Compatibility: `.agents/skills/` and `~/.agents/skills/` (already scanned) and `.claude/skills/`
when Claude Code Compatibility is enabled — those files stay Claude / Agent
Skills, not remapped to Kilo.

Quoted Agent Skills fields: `name` yes (64 chars, lowercase/hyphens);
`description` yes (1024).

## Name vs directory

Quoted (2026-12-26, "Naming Rules"):

> Kilo Code identifies each skill by the `name` field in its frontmatter, not by
> its directory name; the `name` field does not need to match the folder.

`agent-skills.skill.name-does-not-match-directory` therefore does not run on
`.kilo/skills`. The 2026-11-14 page contradicted itself on this; the passages that
required a match are gone. The page also asks for unique names; the scanner has
no Kilo check for that.

## Deliberately unread

- Extra skill paths and remote URLs in `kilo.jsonc`.
- Embedded shell commands (``!`command` ``) in a `SKILL.md` body.

## Staleness risk: MEDIUM
