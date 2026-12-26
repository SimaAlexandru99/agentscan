# VS Code custom instructions

**Source:** https://code.visualstudio.com/docs/agent-customization/custom-instructions
**Read:** 2026-12-26 (how-to and reference page; no captured fact changed). Earlier: 2026-12-02
**Reference (format and location tables):** https://code.visualstudio.com/docs/agents/reference/custom-instructions-reference
**Depends on it:** discovery of `.github/copilot-instructions.md` and
`.github/instructions/*.instructions.md`

## Project-wide file

Quoted (reference page table, Copilot row):

> `.github/copilot-instructions.md` or `AGENTS.md`

The how-to page: "The harness includes guidance
from its project instruction files."

## Targeted files

Quoted (reference page):

> An `*.instructions.md` file contains an optional YAML header between `---`
> delimiters, followed by Markdown instructions

Default location is `.github/instructions/**/*.instructions.md` (the page's
glob, which includes subdirectories). Frontmatter
fields `name`, `description`, and `applyTo` are **optional**.

Do not emit missing-name / missing-description errors for these files.

## Staleness risk: HIGH
