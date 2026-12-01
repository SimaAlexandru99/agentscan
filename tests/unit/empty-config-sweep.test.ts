import { describe, expect, test } from "bun:test";
import { mkPinnedProject, write } from "../helpers/tmp";
import { findingsFor } from "../helpers/scan";

/** `{}` is a valid empty config for every one of these files: no servers, no hooks, no settings. */
const EMPTY_OBJECT_FILES = [
  ".mcp.json",
  ".claude/settings.json",
  ".claude/settings.local.json",
  ".vscode/mcp.json",
  ".cursor/mcp.json",
  ".cursor/hooks.json",
  ".gemini/settings.json",
  ".qwen/settings.json",
  ".agents/hooks.json",
  ".windsurf/hooks.json",
  ".devin/hooks.v1.json",
  ".devin/mcp_config.json",
  ".devin/config.json",
  ".codex/hooks.json",
  ".factory/hooks.json",
  ".factory/mcp.json",
  ".factory/settings.json",
  ".grok/hooks/empty.json",
  ".github/hooks/empty.json",
  ".github/mcp.json",
  ".commandcode/settings.json",
  ".zed/settings.json",
  ".amp/settings.json",
  "opencode.json",
];

describe("{} is not config.unreadable", () => {
  for (const rel of EMPTY_OBJECT_FILES) {
    test(rel, () => {
      const root = mkPinnedProject("agentscan-empty-sweep-");
      write(root, rel, "{}");
      expect(findingsFor(root).facts.configErrors).toEqual([]);
    });
  }
});
