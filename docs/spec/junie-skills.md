# Junie skills

**Source:** https://junie.jetbrains.com/docs/agent-skills.html
**Read:** 2026-12-26. Earlier: 2026-12-02, 2026-11-14
**Depends on it:** `agent-skills.skill.*` on `.junie/skills`, except
`missing-description` and `name-does-not-match-directory` (not quoted)

## Locations

Quoted: `<projectRoot>/.junie/skills/<skill-name>/` and
`~/.junie/skills/`. Also `.agents/skills/` (already scanned as portable
Agent Skills with required `description`).

`SKILL.md` is required. A folder without it is not a skill.

## Frontmatter

Field table, quoted:

- `name` (Yes): "A unique non-empty identifier for the skill, up to 64 characters. Skills with names longer than 64 characters fail to load."
- `description` (No): "A short summary that Junie CLI can use to determine the skill's relevance to the current task. Descriptions longer than 1,024 characters are truncated."

| Limit | Junie | agentscan on `.junie/skills` |
|-------|-------|------------------------------|
| `name` over 64 characters | fails to load | `agent-skills.skill.name-too-long`, error |
| `description` over 1024 characters | truncated, still loads | `agent-skills.skill.description-too-long`, **warning** (an error for other tools) |
| Characters in `name` | not stated | still `agent-skills.skill.invalid-name`, error, from the Agent Skills format the page builds on |

Optional `skill-dependencies` (list of skill names) is documented and not checked.

`description` is optional because "Junie CLI can extract a description from the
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
