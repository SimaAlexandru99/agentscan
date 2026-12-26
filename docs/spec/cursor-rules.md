# Cursor project rules

**Source:** https://docs.grok.com/build/agents-window/rules (moved from https://cursor.com/docs/rules, 2026-12-26)
**Read:** 2026-12-26 (rebranded to Grok Build; no captured fact changed). Earlier: 2026-12-01
**Depends on it:** `cursor.rule.too-large`, `.cursor/rules/**/*.mdc` discovery

## Location and extension

Quoted:

> Project rules live in `.cursor/rules` as `.mdc` files

> Project rules must use the `.mdc` extension. A plain `.md` file in
> `.cursor/rules` is ignored by the rules system

That is the Agents Window. The Terminal UI "reads the `*.md` files in
`.cursor/rules/` and `.claude/rules/` for compatibility"; see
[grok-rules.md](grok-rules.md). Discovery here stays `.mdc` only.

## Nested AGENTS.md

Quoted:

> Grok Build supports AGENTS.md in the project root and subdirectories.

> Nested `AGENTS.md` support in subdirectories is now available.

## Size recommendation

Quoted best practice:

> Keep rules under 500 lines

That is a vendor recommendation, not a load failure. `cursor.rule.too-large`
is `info`.

## Staleness risk: HIGH
