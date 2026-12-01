# Junie skills

**Source:** https://junie.jetbrains.com/docs/agent-skills.html
**Read:** 2026-12-01 (locations and required fields unchanged; body-fallback wording changed). Earlier: 2026-11-14
**Depends on it:** `agent-skills.skill.*` on `.junie/skills`, except
`missing-description` and `name-does-not-match-directory` (not quoted)

## Locations

Quoted: `<projectRoot>/.junie/skills/<skill-name>/` and
`~/.junie/skills/`. Also `.agents/skills/` (already scanned as portable
Agent Skills with required `description`).

`SKILL.md` is required. A folder without it is not a skill.

## Frontmatter

Quoted table: `name` is required (unique identifier). `description` is
**optional** ("No" — a short summary Junie can use). Live page (2026-12-01):
the field is optional because "Junie CLI can extract a description from the
body content"; "if description is omitted, make sure the body contains at least
one paragraph of text". (2026-11-14 wording: "extracts the first paragraph of
the body content" and "will fail to load".) This is a load condition, not a
frontmatter-field requirement; not turned into a rule here.

Do not emit `agent-skills.skill.missing-description` for
`sourceProvider === "junie"`. Do not emit
`agent-skills.skill.name-does-not-match-directory` — the page does not
require `name` to equal the folder.

Portable `.agents/skills` in the same project still requires description.

## Deliberately unread

- `--skill-location` / `skill-locations` in config.json
- Extension-provided skills
- Junie MCP (separate page; not this capture)

## Staleness risk: HIGH
