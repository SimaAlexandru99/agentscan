# Claude Code memory — CLAUDE.md and `.claude/rules/`

**Source:** https://code.claude.com/docs/en/memory
**Read:** 2026-12-26 (load-order wording changed; `AGENTS.md` fallback recorded)
**Depends on it:** `budget.claude-md`, walk-up `CLAUDE.md` discovery, `.claude/rules/` inventory, `--global` user memory

## Project locations

Quoted:

> **Project instructions** | `./CLAUDE.md` or `./.claude/CLAUDE.md`. See AGENTS.md
> for when `./AGENTS.md` loads instead of or alongside them

> CLAUDE.md and CLAUDE.local.md files in the directory hierarchy above the
> working directory are loaded at launch.

## Load order

Quoted:

> Claude Code loads `CLAUDE.md` and `CLAUDE.local.md` from your current working
> directory and the directories above it.

> Claude Code skips the filesystem root when it checks parent directories.

> All discovered files are concatenated into context rather than overriding
> each other.

## When Claude reads `AGENTS.md`

Quoted (2026-12-26; Claude Code v2.1.277 or later):

> By default, Claude reads `AGENTS.md` only when you have no `CLAUDE.md` in your
> working directory or above it.

A `CLAUDE.md`, `.claude/CLAUDE.md` or `CLAUDE.local.md` there counts. When none
does, Claude reads "every `AGENTS.md` and `.claude/AGENTS.md` in your working
directory and the directories above it". agentscan inventories `AGENTS.md` on its
own row ([agents-md.md](agents-md.md)), does not model this fallback, and does
not read `.claude/AGENTS.md`.

## Size

Quoted:

> Size: target under 200 lines per CLAUDE.md file. Longer files consume more
> context and reduce adherence.

That is a vendor recommendation. `budget.claude-md` stays `info`.

## Rules directory

Quoted:

> Place markdown files in your project's `.claude/rules/` directory. […] All
> `.md` files are discovered recursively.

No numeric line budget is stated for individual rule files. Do not apply
`budget.agents-md` or invent a 150-line rule limit.

## User memory (`--global`)

Quoted:

> User instructions | `~/.claude/CLAUDE.md`, or `CLAUDE.md` in the directory you
> set as `CLAUDE_CONFIG_DIR` | Personal preferences for all projects

> Personal rules in `~/.claude/rules/` apply to every project on your
> machine.

> User-scope memory files, such as `~/.claude/CLAUDE.md` and
> `~/.claude/rules/`, are files you wrote yourself.

agentscan opens those two locations only with `--global` / `includeGlobal`,
under `CLAUDE_CONFIG_DIR` when that variable is set. The same variable
relocates `~/.claude.json` to `$CLAUDE_CONFIG_DIR/.claude.json` (SDK page,
read 2026-11-12). Unset, that file stays `~/.claude.json`. Managed / org
`CLAUDE.md` and auto-memory under `~/.claude/projects/` stay unread.

## Staleness risk: MEDIUM
