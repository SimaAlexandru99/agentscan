# Antigravity skills

**Source:** https://antigravity.google/docs/skills
**Read:** 2026-12-26
**Depends on it:** discovery only. No new rule id. This page is not in
`SPEC_SURFACES`.

The page calls skills an open standard. A skill is a folder with `SKILL.md`.
The page's frontmatter table says `description` is required and `name` is
optional (it defaults to the folder). This scanner applies the Agent Skills
contract (`agent-skills.skill.*`) except for `name`: a global Antigravity skill
that omits `name` gets no `missing-name` or `name-does-not-match-directory`. A
workspace `.agents/skills` entry is shared by several tools, so it keeps the full
Agent Skills contract.

## Files

| Scope | Path | Opened by agentscan |
|-------|------|---------------------|
| Workspace | `<workspace>/.agents/skills/<skill>/` and the same directory in each parent up to the scan root | already, as the `agent-skills` provider. Not a second Antigravity fact |
| Global | `~/.gemini/config/skills/<skill>/` | `--global` only, `sourceProvider: antigravity`, schema `agent-skills` |
| Global | `~/.agents/skills/<skill>/` ("cross-tool Agent Skills location") | `--global` only, as the `agent-skills` provider |

Unread in this pass: `~/.gemini/config/plugins/<plugin>/skills/`,
`~/.gemini/antigravity-cli/skills/`, `~/.gemini/skills/`, and the IDE legacy
directory `~/.gemini/antigravity/skills/`. The workspace `.agent/skills`, for which
the page "still maintains backward compatibility", is unread too, as are the
`.agents/skills.json` and `~/.gemini/config/skills.json` manifests and
`personal_customization_dir`.

Not modelled: versioned directories (`<package>/<version>/SKILL.md`). The name
check compares `name` with the version folder, so such a skill can get
`agent-skills.skill.name-does-not-match-directory`. The page's size limits (800
lines or 46,080 bytes per read, 24,000 bytes for a preloaded body, 20,000 tokens
in total) are not checked.
