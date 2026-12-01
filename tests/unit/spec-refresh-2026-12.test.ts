import { describe, expect, test } from "bun:test";
import { mkPinnedProject, write } from "../helpers/tmp";
import { findings, findingsFor, ruleIds } from "../helpers/scan";
import { withEnv, withHome } from "../helpers/env";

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

describe("codex.hook.disabled", () => {
  const HOOKS_JSON = JSON.stringify({
    hooks: { Stop: [{ hooks: [{ type: "command", command: "echo stop" }] }] },
  });
  const disabled = (root: string, global = false) =>
    findings(root, global).filter((f) => f.ruleId === "codex.hook.disabled");

  test("hooks.json with [features] hooks = false is one warning per hooks file", () => {
    const root = mkPinnedProject("agentscan-codex-off-");
    write(root, ".codex/hooks.json", HOOKS_JSON);
    write(root, ".codex/config.toml", "[features]\nhooks = false\n");
    const found = disabled(root);
    expect(found).toHaveLength(1);
    expect(found[0]?.severity).toBe("warning");
  });

  test("hooks are on by default: no [features] table, no finding", () => {
    const root = mkPinnedProject("agentscan-codex-default-");
    write(root, ".codex/hooks.json", HOOKS_JSON);
    write(root, ".codex/config.toml", 'model = "x"\n');
    expect(disabled(root)).toEqual([]);
  });

  test("the deprecated codex_hooks = false alias disables, and hooks wins over it", () => {
    const off = mkPinnedProject("agentscan-codex-alias-");
    write(off, ".codex/hooks.json", HOOKS_JSON);
    write(off, ".codex/config.toml", "[features]\ncodex_hooks = false\n");
    expect(disabled(off)).toHaveLength(1);
    const on = mkPinnedProject("agentscan-codex-alias-on-");
    write(on, ".codex/hooks.json", HOOKS_JSON);
    write(on, ".codex/config.toml", "[features]\nhooks = true\ncodex_hooks = false\n");
    expect(disabled(on)).toEqual([]);
  });

  test("inline [hooks] in the same config.toml is reported", () => {
    const root = mkPinnedProject("agentscan-codex-inline-off-");
    write(
      root,
      ".codex/config.toml",
      '[features]\nhooks = false\n\n[[hooks.Stop]]\n\n[[hooks.Stop.hooks]]\ntype = "command"\ncommand = "echo stop"\n',
    );
    expect(disabled(root)).toHaveLength(1);
  });

  test("[hooks.state] trust records alone are not configured hooks", () => {
    const root = mkPinnedProject("agentscan-codex-state-off-");
    write(
      root,
      ".codex/config.toml",
      '[features]\nhooks = false\n\n[hooks.state."/repo/.codex/hooks.json:stop:0:0"]\ntrusted_hash = "abc"\n',
    );
    expect(disabled(root)).toEqual([]);
  });

  test("user config.toml hooks = false counts only under --global", () => {
    const home = mkPinnedProject("agentscan-codex-home-");
    const root = mkPinnedProject("agentscan-codex-proj-");
    write(root, ".codex/hooks.json", HOOKS_JSON);
    write(home, ".codex/config.toml", "[features]\nhooks = false\n");
    withEnv({ CODEX_HOME: undefined }, () =>
      withHome(home, () => {
        expect(disabled(root)).toEqual([]);
        expect(disabled(root, true).length).toBeGreaterThan(0);
      }),
    );
  });

  test("a project hooks = true overrides a user hooks = false", () => {
    const home = mkPinnedProject("agentscan-codex-home2-");
    const root = mkPinnedProject("agentscan-codex-proj2-");
    write(root, ".codex/hooks.json", HOOKS_JSON);
    write(root, ".codex/config.toml", "[features]\nhooks = true\n");
    write(home, ".codex/config.toml", "[features]\nhooks = false\n");
    withEnv({ CODEX_HOME: undefined }, () =>
      withHome(home, () => {
        expect(disabled(root, true)).toEqual([]);
      }),
    );
  });
});

describe("Factory hooks page, read 2026-12-01", () => {
  const cmd = (command: string) => [{ hooks: [{ type: "command", command }] }];

  test("hooksDisabled at the top of hooks.json or inside settings hooks is not an event", () => {
    const root = mkPinnedProject("agentscan-factory-disabled-");
    write(root, ".factory/hooks.json", JSON.stringify({ hooksDisabled: false, Stop: cmd("echo stop") }));
    write(root, ".factory/settings.local.json", JSON.stringify({ hooks: { hooksDisabled: true } }));
    const scan = findingsFor(root);
    expect(scan.facts.configErrors).toEqual([]);
    expect(scan.findings.map((f) => f.ruleId)).not.toContain("factory.hook.unknown-event");
  });

  test("hooks.json replaces the same event in settings.json, even with []", () => {
    const root = mkPinnedProject("agentscan-factory-replace-");
    write(root, ".factory/hooks.json", JSON.stringify({ Stop: [], PreToolUse: cmd("echo pre") }));
    write(
      root,
      ".factory/settings.json",
      JSON.stringify({ hooks: { Stop: cmd("./gone-stop.sh"), PreToolUse: cmd("./gone-pre.sh"), SessionEnd: cmd("./gone-end.sh") } }),
    );
    const missing = findings(root)
      .filter((f) => f.ruleId === "factory.hook.missing-script")
      .map((f) => f.subject);
    expect(missing).toEqual(["hook:SessionEnd:./gone-end.sh"]);
  });

  test("settings.local.json hooks are read", () => {
    const root = mkPinnedProject("agentscan-factory-local-");
    write(root, ".factory/settings.local.json", JSON.stringify({ hooks: { BeforeTool: cmd("echo x") } }));
    expect(ruleIds(root)).toContain("factory.hook.unknown-event");
  });
});

describe("VS Code Local hooks, read 2026-12-01", () => {
  const hooksFile = (root: string, entry: Record<string, unknown>) =>
    write(root, ".github/hooks/local.json", JSON.stringify({ hooks: { PreToolUse: [entry] } }));

  test("an entry without type is a command hook", () => {
    const root = mkPinnedProject("agentscan-vscode-untyped-");
    hooksFile(root, { command: "echo ok" });
    expect(ruleIds(root).filter((id) => id.startsWith("vscode.hook."))).toEqual([]);
  });

  test("a bash- or powershell-only entry has a command", () => {
    const root = mkPinnedProject("agentscan-vscode-fallback-");
    hooksFile(root, { type: "command", bash: "echo ok", powershell: "Write-Output ok" });
    expect(ruleIds(root)).not.toContain("vscode.hook.command-without-command");
  });

  test("the host's fallback is path-checked", () => {
    const root = mkPinnedProject("agentscan-vscode-fallback-missing-");
    const key = process.platform === "win32" ? "powershell" : "bash";
    hooksFile(root, { type: "command", [key]: "./gone.sh" });
    expect(ruleIds(root)).toContain("vscode.hook.missing-script");
  });

  test("a present non-command type is still unknown", () => {
    const root = mkPinnedProject("agentscan-vscode-http-");
    hooksFile(root, { type: "http", url: "https://example.test" });
    expect(ruleIds(root)).toContain("vscode.hook.unknown-handler-type");
  });
});
