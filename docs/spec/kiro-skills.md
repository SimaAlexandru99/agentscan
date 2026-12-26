# Kiro skills

**Source:** https://kiro.dev/docs/skills/
**Read:** 2026-12-26 (no captured fact changed). Earlier: 2026-12-01 (`.agents/skills` locations added), 2026-11-14
**Depends on it:** `agent-skills.skill.*` on `.kiro/skills`

Quoted (2026-11-14): Kiro supports the Agent Skills open standard.

## Locations

| Scope | Path | Opened by agentscan |
|-------|------|---------------------|
| Workspace | `.kiro/skills/` | yes |
| User | `~/.kiro/skills/` | `--global` only |
| Workspace (CLI 3.7.1+) | `.agents/skills/` | yes, as portable Agent Skills (`agent-skills` provider) |
| User (CLI 3.7.1+) | `~/.agents/skills/` | `--global` only, as portable Agent Skills |

Quoted (2026-12-01): "In Kiro CLI 3.7.1 or later, Kiro also loads skills from
.agents/skills/ in the workspace and ~/.agents/skills/ in your home directory.
Within one scope, a .kiro/skills/ skill wins over an .agents/skills/ skill with
the same name." Those directories are already scanned under the same Agent
Skills contract, so nothing changes in `src/`.

Quoted (2026-11-14): `name` | Yes | Must match folder name. Lowercase letters,
numbers, and hyphens only (max 64 chars). `description` | Yes | When to use this
skill … (max 1024 chars). `license` is optional.

Custom agents do not load skills by default; they need `skill://` in their
`resources`. Source: https://kiro.dev/docs/skills/ (unchanged URL).

Workspace skills take priority over global skills of the same name. This
scanner inventories both; it does not simulate override as runtime.

## Staleness risk: MEDIUM
