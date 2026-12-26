# Grok Build project rules and AGENTS.md family

**Source:** https://docs.grok.com/build/features/project-rules (moved from https://docs.x.ai/build/features/project-rules, 2026-12-26)
**Read:** 2026-12-26 (compatibility paragraph rewritten, now covers `.mdc`). Earlier: 2026-12-01
**Depends on it:** discovery of `.grok/rules/*.md`, `Agents.md`, `AGENT.md`

Also consulted: https://docs.grok.com/build/features/skills-plugins-marketplaces
(Agents.md compatibility list).

## Instruction files

Quoted family walked from cwd to the repo root:

`AGENTS.md`, `Agents.md`, `AGENT.md`

CHANGED-MEANING (2026-11-14): the live page now also reads the Claude names
in each directory. Quoted:

> Within each directory, Grok reads any of `AGENTS.md`, `Agents.md`, `AGENT.md`,
> `CLAUDE.md`, `Claude.md`, and `CLAUDE.local.md`, plus every `*.md` file in a
> `.grok/rules/` directory.

Previously captured (2026-08-31): `CLAUDE.md`, `Claude.md`, `CLAUDE.local.md`
stay Claude-owned. `src/discover/policy.ts` still attributes `CLAUDE.md` and
`CLAUDE.local.md` to `claude`; whether they also become Grok sources is a code
decision, not made here. No `grok.*` rule id is listed in `Depends on it`.
This scanner already walks `AGENTS.md`. `Agents.md` and `AGENT.md` are
inventoried as Grok instruction files (`sourceProvider: grok`).

Quoted:

> Files are loaded in full, with no size cap

Do not emit a Grok line-budget check. Do not apply `cursor.rule.too-large`.

Quoted:

> Files ignored by `.gitignore` are skipped

agentscan does not honor `.gitignore`. Gitignored instruction files stay
**unread** as a Grok-specific filter.

## `.grok/rules/`

Quoted: every `*.md` file in a `.grok/rules/` directory. Inventoried with
`sourceProvider: grok`. No published line budget.

`.claude/rules/` and `.cursor/rules/` are compatibility reads and stay on
those providers. Quoted:

> Grok loads the plain `*.md` files sitting directly in those directories in
> every session: frontmatter such as `globs` or `alwaysApply` is stripped rather
> than applied, and nested subdirectories are not searched. Grok also loads
> `.mdc` rules sitting directly in `.cursor/rules/`: one with
> `alwaysApply: true` in full, and one with `globs` or a description as a pointer
> to the file.

agentscan does not report on how Grok would treat those files.

## Global rules

Quoted: global rules in `~/.grok/`. That path is not a filename pattern.
User-global instruction files other than the documented `~/.grok/skills`
and `~/.grok/hooks` trees are unread.

## Staleness risk: HIGH
