# Cursor skills

**Source:** https://docs.grok.com/build/agents-window/skills (moved from https://cursor.com/docs/skills, 2026-12-26)
**Read:** 2026-12-26 (rebranded to Grok Build; locations and required fields unchanged). Earlier: 2026-12-01
**Depends on it:** `agent-skills.skill.*`, `skill.missing-skill-md`

Cursor project skills live under `.cursor/skills` and `.agents/skills`. Both
use the Agent Skills contract (`name` and `description` required). Discovery
walks recursively for directories that contain `SKILL.md`; a grouping folder
such as `.cursor/skills/frontend/` is not itself a skill.

Quoted: "Skills are automatically loaded from these locations:" then
`.agents/skills/` (Project-level), `.cursor/skills/` (Project-level),
`~/.agents/skills/` (User-level, local machine), and `~/.cursor/skills/`
(User-level, local machine). Quoted: "For compatibility, Grok Build also loads skills from Claude and Codex directories: `.claude/skills/`,
`.codex/skills/`, `~/.claude/skills/`, and `~/.codex/skills/`." The page does
not say those directories use the Agent Skills contract. Quoted frontmatter:
"Must match the parent folder name." (`name`).

The `metadata` row is looser than the portable spec. Quoted: "Arbitrary
key-value mapping for additional metadata." Decided 2026-12-26: `.cursor/skills`
keeps the portable string-to-string contract on purpose, so a non-string value
is still `agent-skills.skill.invalid-metadata`. The same page calls Agent Skills
"an open standard" that works "across any agent that supports" it.

Not checked: `paths` (string or list), `disable-model-invocation`, `icon`,
`color`.

Nested package roots (`packages/app/.cursor/skills`) are in scope. Product
identity stays `cursor`; the file schema is `agent-skills`.

Claude-native `.claude/skills` keep the looser Claude contract (name optional,
no name-vs-directory check). Cursor also loads `.claude/skills` for
compatibility; no decision has been made on whether Cursor should apply
the Claude contract to those files.

## Staleness risk: HIGH
