import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { FENCE_BLOCK } from "../facts/text";

/**
 * A backticked relative path with at least one slash and an extension. Globs,
 * URLs, `~`, `$VAR`, `<placeholder>`, `@scope/pkg`, `owner/repo` and
 * `file:line` all fail it.
 * shortcut: bare `README.md` and directories go unchecked; widen if misses matter.
 */
const RELATIVE_PATH = /^(?:\.{1,2}\/)?[\w.-]+(?:\/[\w.-]+)+\.[A-Za-z0-9]{1,8}$/;

/** True when `rel` exists below the file's own directory or any ancestor of it. */
function resolvesUpward(rel: string, dir: string): boolean {
  for (let current = dir; ; current = dirname(current)) {
    if (existsSync(join(current, rel))) {
      return true;
    }
    if (dirname(current) === current) {
      return false;
    }
  }
}

/**
 * Inline-code file paths in an instruction file that exist nowhere above it.
 * Fenced blocks are skipped: paths there illustrate commands, not files.
 */
export function deadReferences(text: string, filePath: string): string[] {
  const out = new Set<string>();
  for (const match of text.replace(FENCE_BLOCK, "").matchAll(/`([^`\n]+)`/g)) {
    const rel = match[1];
    if (rel !== undefined && RELATIVE_PATH.test(rel) && !resolvesUpward(rel, dirname(filePath))) {
      out.add(rel);
    }
  }
  return [...out];
}
