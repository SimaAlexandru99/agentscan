# VS Code custom agents

**Source:** https://code.visualstudio.com/docs/agent-customization/custom-agents
**Read:** 2026-12-26 (how-to and reference page; frontmatter `hooks` now take Copilot forms). Earlier: 2026-12-02
**Reference (field and location tables):** https://code.visualstudio.com/docs/agents/reference/custom-agent-file-reference
**Depends on it:** discovery of `.github/agents/*.agent.md` (and `.md` in that folder)

## Location

Quoted (reference page table row):

> Workspace | `.github/agents` folder | `.agent.md` or `.md` files

Quoted (how-to page): "save it as `.github/agents/reviewer.agent.md`, creating the
folders if needed."

The reference also lists user agents in `~/.copilot/agents`. That folder is unread.

## Frontmatter

The header is **optional**. Quoted field table:

| Field | Required? |
|-------|-----------|
| `name` | No — “The agent's name in the UI. Defaults to the file name.” |
| `description` | “What the agent does and when to use it. Required by the Copilot schema.” |

Do **not** emit `claude.agent.missing-name` or `claude.agent.missing-frontmatter`
as errors for these files. Identity may come from the filename.
`claude.agent.*` runs on Claude agents only, so a `.github/agents` file without
the `description` that the Copilot schema requires is deliberately not reported.

## Frontmatter `hooks`

Quoted (reference page, `hooks` row): “Hook event map scoped to this agent.
Supported by Local and Copilot, including plugin-provided agents.” Quoted
([hooks guide](https://code.visualstudio.com/docs/agent-customization/hooks)):

> VS Code preserves the `hooks` field when converting custom agents for Copilot,
> including plugin-provided agents.

Decided 2026-12-26: these hooks are checked against the union of both harnesses,
because one file serves both:

- Events: the eight Local names, the Copilot camelCase names, and Copilot's
  documented PascalCase aliases ([copilot-hooks.md](copilot-hooks.md)).
- Handlers: `command` (with `windows` / `linux` / `osx`, or Copilot's `exec`) and
  `http`. `type: "prompt"` is still `vscode.hook.unknown-handler-type`
  (`copilot.hook.unknown-handler-type` on a Copilot-only event); Copilot
  documents "command or HTTP hooks" here.
- An event that only Copilot documents, an `http` handler and an `exec` entry
  report under `copilot.hook.*`; everything else under `vscode.hook.*`.

They are not parsed as Claude nested groups: a documented flat `type: command`
array must not become `claude.hook.invalid-group`.

## Staleness risk: HIGH
