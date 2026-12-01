import { describe, expect, test } from "bun:test";
import { mkPinnedProject, write } from "../helpers/tmp";
import { findings, findingsFor, ruleIds } from "../helpers/scan";
import { withHome } from "../helpers/env";

function claudeHooks(root: string, hooks: Record<string, unknown>): void {
  write(root, ".claude/settings.json", JSON.stringify({ hooks }));
}

describe("Claude hooks page, read 2026-12-01", () => {
  test("PreSkillShellCommand is a dispatched event and runs the page's exec-form example", () => {
    const root = mkPinnedProject("agentscan-claude-preskill-");
    write(root, ".claude/hooks/block-rm.sh", "#!/bin/sh\n");
    claudeHooks(root, {
      PreSkillShellCommand: [
        {
          matcher: "Bash|PowerShell",
          hooks: [
            {
              type: "command",
              command: "${CLAUDE_PROJECT_DIR}/.claude/hooks/block-rm.sh",
              args: [],
              onFailure: "block",
            },
          ],
        },
      ],
    });
    expect(ruleIds(root).filter((id) => id.startsWith("claude.hook."))).toEqual([]);
  });

  test("PreSkillShellCommand accepts command, http, and mcp_tool but not prompt", () => {
    const root = mkPinnedProject("agentscan-claude-preskill-types-");
    claudeHooks(root, {
      PreSkillShellCommand: [
        {
          hooks: [
            { type: "http", url: "https://example.test/hook" },
            { type: "mcp_tool", server: "s", tool: "t" },
            { type: "prompt", prompt: "block rm" },
          ],
        },
      ],
    });
    const incompatible = findings(root).filter((f) => f.ruleId === "claude.hook.incompatible-handler");
    expect(incompatible).toHaveLength(1);
  });

  test("Setup supports only command hooks", () => {
    const root = mkPinnedProject("agentscan-claude-setup-");
    claudeHooks(root, {
      Setup: [{ hooks: [{ type: "command", command: "echo ok" }, { type: "mcp_tool", server: "s", tool: "t" }] }],
    });
    const incompatible = findings(root).filter((f) => f.ruleId === "claude.hook.incompatible-handler");
    expect(incompatible).toHaveLength(1);
  });

  test("exec form with args: [] keeps a path with a space as one executable", () => {
    const root = mkPinnedProject("agentscan-claude-exec-space-");
    write(root, "my tools/run.sh", "#!/bin/sh\n");
    claudeHooks(root, {
      Stop: [{ hooks: [{ type: "command", command: "${CLAUDE_PROJECT_DIR}/my tools/run.sh", args: [] }] }],
    });
    expect(ruleIds(root)).not.toContain("claude.hook.missing-script");
  });

  test("exec form with args: [] still reports a missing script", () => {
    const root = mkPinnedProject("agentscan-claude-exec-missing-");
    claudeHooks(root, {
      Stop: [{ hooks: [{ type: "command", command: "${CLAUDE_PROJECT_DIR}/.claude/hooks/gone.sh", args: [] }] }],
    });
    expect(ruleIds(root)).toContain("claude.hook.missing-script");
  });

  test("exec form checks the script operand in args", () => {
    const root = mkPinnedProject("agentscan-claude-exec-args-");
    claudeHooks(root, {
      PostToolUse: [{ hooks: [{ type: "command", command: "node", args: ["./scripts/gone.js", "--fix"] }] }],
    });
    expect(ruleIds(root)).toContain("claude.hook.missing-script");
  });

  test("async, asyncRewake, shell, onFailure, if, and statusMessage produce no findings", () => {
    const root = mkPinnedProject("agentscan-claude-fields-");
    claudeHooks(root, {
      PreToolUse: [
        {
          matcher: "Bash",
          hooks: [
            {
              type: "command",
              command: "echo ok",
              async: true,
              asyncRewake: false,
              shell: "bash",
              onFailure: "continue",
              if: "Bash(git *)",
              statusMessage: "checking",
            },
          ],
        },
      ],
    });
    expect(findingsFor(root).facts.configErrors).toEqual([]);
    expect(ruleIds(root).filter((id) => id.startsWith("claude.hook."))).toEqual([]);
  });
});

describe("an empty or MCP-less settings file is not a config error", () => {
  const unreadable = (root: string, global = false) =>
    findingsFor(root, global).facts.configErrors.map((err) => err.path);

  for (const [rel, body] of [
    [".gemini/settings.json", "{}"],
    [".gemini/settings.json", '{"ui":{"theme":"dark"}}'],
    [".cursor/mcp.json", "{}"],
    [".mcp.json", "{}"],
    [".vscode/mcp.json", "{}"],
  ] as const) {
    test(`${rel} ${body}`, () => {
      const root = mkPinnedProject("agentscan-empty-settings-");
      write(root, rel, body);
      expect(unreadable(root)).toEqual([]);
      expect(ruleIds(root)).not.toContain("config.unreadable");
    });
  }

  test("user ~/.gemini/settings.json {} under --global", () => {
    const home = mkPinnedProject("agentscan-empty-gemini-home-");
    const root = mkPinnedProject("agentscan-empty-gemini-proj-");
    write(home, ".gemini/settings.json", "{}");
    withHome(home, () => {
      expect(unreadable(root, true).filter((p) => p.includes(".gemini"))).toEqual([]);
    });
  });

  test("a non-object mcpServers or a non-server root still errors", () => {
    const gemini = mkPinnedProject("agentscan-bad-gemini-");
    write(gemini, ".gemini/settings.json", '{"mcpServers": 5}');
    expect(unreadable(gemini).some((p) => p.endsWith("settings.json"))).toBe(true);
    const mcp = mkPinnedProject("agentscan-bad-mcp-");
    write(mcp, ".mcp.json", '{"theme": "dark"}');
    expect(unreadable(mcp).some((p) => p.endsWith(".mcp.json"))).toBe(true);
  });
});
