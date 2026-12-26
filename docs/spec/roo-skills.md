# Roo Code skills

**Source:** https://roocodeinc.github.io/Roo-Code/features/skills/
(moved from https://docs.roocode.com/features/skills, 2026-12-26)
**Read:** 2026-12-26
**Depends on it:** `agent-skills.skill.*` on `.roo/skills`

Quoted locations: `.roo/skills/` (project), `~/.roo/skills/` (global).
Also `~/.agents/skills/` (already scanned as portable Agent Skills).

Quoted naming rules:

> The `name` field must exactly match the directory name (or symlink name)

> Both `name` and `description` are required

> Descriptions must be 1–1024 characters (trimmed)

Project skills override global skills. This scanner inventories both.

## Deliberately unread

- Mode-specific directories, `skills-{mode}/` (for example `.roo/skills-code/`,
  `.agents/skills-architect/`, and the same under `~/`). A `SKILL.md` there gets no
  check.

## Staleness risk: MEDIUM
