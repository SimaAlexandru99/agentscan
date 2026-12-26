import { describe, expect, test } from "bun:test";
import { join } from "node:path";
import { withHome } from "../helpers/env";
import { findings, findingsFor, ruleIds } from "../helpers/scan";
import { mkPinnedProject, mkPinnedRoot, write } from "../helpers/tmp";

/** Vendor pages re-read on 2026-12-26. Each block names the capture it follows. */

const json = JSON.stringify;

function project(files: Record<string, unknown>): string {
  const root = mkPinnedProject("agentscan-drift-1226-");
  for (const [rel, body] of Object.entries(files)) {
    write(root, rel, typeof body === "string" ? body : json(body));
  }
  return root;
}

const idsOf = (files: Record<string, unknown>, global = false): string[] => ruleIds(project(files), global);
const matching = (ids: string[], part: string): string[] => ids.filter((id) => id.includes(part));

describe("Claude hooks (docs/spec/hook-events.md)", () => {
  const hooks = (handler: unknown) => ({ ".claude/settings.json": { hooks: { Interrupt: [{ hooks: [handler] }] } } });

  test("Interrupt is a known event for command, http, and mcp_tool", () => {
    for (const handler of [
      { type: "command", command: "echo ok" },
      { type: "http", url: "https://example.test/hook" },
      { type: "mcp_tool", server: "s", tool: "t" },
    ]) {
      expect(matching(idsOf(hooks(handler)), "claude.hook.")).toEqual([]);
    }
  });

  test("Interrupt does not accept prompt or agent handlers", () => {
    for (const type of ["prompt", "agent"]) {
      expect(idsOf(hooks({ type, prompt: "x" }))).toContain("claude.hook.incompatible-handler");
    }
  });
});

describe("Cursor hooks (docs/spec/cursor-hooks.md)", () => {
  const cursor = (entry: unknown) => idsOf({ ".cursor/hooks.json": { version: 1, hooks: { beforeShellExecution: [entry] } } });

  test("the page's prompt example needs no command", () => {
    const ids = cursor({ type: "prompt", prompt: "Only allow read-only operations.", timeout: 10 });
    expect(matching(ids, "cursor.hook.")).toEqual([]);
  });

  test("a prompt hook with neither prompt nor command is still a defect", () => {
    expect(cursor({ type: "prompt" })).toContain("cursor.hook.command-without-command");
    expect(cursor({ type: "prompt", prompt: "" })).toContain("cursor.hook.command-without-command");
  });

  test("a command hook does not get away with only a prompt", () => {
    expect(cursor({ type: "command", prompt: "x" })).toContain("cursor.hook.command-without-command");
  });

  test("user hooks run from ~/.cursor, not from the scanned project", () => {
    const home = mkPinnedRoot("agentscan-drift-home-");
    write(home, ".cursor/hooks.json", json({ version: 1, hooks: { afterFileEdit: [{ command: "./hooks/format.sh" }] } }));
    const root = project({ "hooks/format.sh": "#!/bin/sh\n" });
    withHome(home, () => {
      expect(ruleIds(root, true)).toContain("cursor.hook.missing-script");
      write(home, ".cursor/hooks/format.sh", "#!/bin/sh\n");
      expect(ruleIds(root, true)).not.toContain("cursor.hook.missing-script");
    });
  });
});

test("Cursor: scanning the home directory itself still runs user hooks from ~/.cursor", () => {
  const home = mkPinnedProject("agentscan-drift-home-");
  write(home, ".cursor/hooks.json", json({ version: 1, hooks: { stop: [{ command: "./hooks/ok.sh" }] } }));
  withHome(home, () => {
    for (const global of [true, false]) {
      expect(ruleIds(home, global)).toContain("cursor.hook.missing-script");
    }
    write(home, ".cursor/hooks/ok.sh", "#!/bin/sh\n");
    for (const global of [true, false]) {
      expect(ruleIds(home, global)).not.toContain("cursor.hook.missing-script");
    }
  });
});

describe("agent frontmatter hooks accept VS Code and Copilot forms (docs/spec/copilot-hooks.md)", () => {
  const agent = (hooks: string) =>
    idsOf({ ".github/agents/reviewer.agent.md": `---\nname: reviewer\ndescription: Reviews\nhooks:\n${hooks}\n---\nReview.\n` });
  const hookIds = (ids: string[]) => ids.filter((id) => id.includes(".hook."));

  test("Copilot runtime names, Copilot-only events, and PascalCase aliases are known", () => {
    for (const event of ["postToolUse", "sessionEnd", "PostToolUseFailure", "PostToolUse"]) {
      expect(hookIds(agent(`  ${event}:\n    - type: command\n      command: echo ok`))).toEqual([]);
    }
  });

  test("http handlers are accepted and still need a url", () => {
    expect(hookIds(agent("  postToolUse:\n    - type: http\n      url: https://example.test/hook"))).toEqual([]);
    expect(hookIds(agent("  postToolUse:\n    - type: http"))).toEqual(["copilot.hook.http-without-url"]);
  });

  test("OS overrides keep working on Copilot-only events", () => {
    const ids = agent("  sessionEnd:\n    - type: command\n      windows: echo w\n      linux: echo l\n      osx: echo m");
    expect(hookIds(ids)).toEqual([]);
  });

  test("a missing script, an unknown event, and an unknown type are still reported", () => {
    expect(agent("  sessionEnd:\n    - type: command\n      command: ./gone.sh")).toContain("copilot.hook.missing-script");
    expect(agent("  PostToolUse:\n    - type: command\n      command: ./gone.sh")).toContain("vscode.hook.missing-script");
    expect(agent("  onWhatever:\n    - type: command\n      command: echo ok")).toContain("vscode.hook.unknown-event");
    expect(agent("  PostToolUse:\n    - type: carrier-pigeon")).toContain("vscode.hook.unknown-handler-type");
  });
});

describe("VS Code Local hook files without version (docs/spec/vscode-hooks.md)", () => {
  const file = (event: string) =>
    idsOf({ ".github/hooks/x.json": { hooks: { [event]: [{ type: "command", command: "echo ok" }] } } });

  test("Copilot event aliases are accepted", () => {
    for (const event of ["preToolUse", "userPromptSubmitted", "agentStop"]) {
      expect(file(event)).not.toContain("vscode.hook.unknown-event");
    }
  });

  test("a Copilot-only event has no Local counterpart and is still unknown", () => {
    expect(file("errorOccurred")).toContain("vscode.hook.unknown-event");
  });
});

describe("Devin hooks (docs/spec/devin-hooks.md)", () => {
  test("PreCompact and SessionTitle are known events", () => {
    const entry = [{ hooks: [{ type: "command", command: "echo ok" }] }];
    expect(matching(idsOf({ ".devin/hooks.v1.json": { PreCompact: entry, SessionTitle: entry } }), "devin.hook.")).toEqual([]);
  });
});

describe("hooks that are switched off are not reported", () => {
  const gone = [{ hooks: [{ type: "command", command: "./gone.sh" }] }];

  test("Claude: disableAllHooks in the settings file that wins", () => {
    const on = { ".claude/settings.json": { disableAllHooks: true, hooks: { PreToolUse: gone } } };
    expect(matching(idsOf(on), "claude.hook.")).toEqual([]);
    expect(idsOf({ ...on, ".claude/settings.local.json": { disableAllHooks: false } })).toContain("claude.hook.missing-script");
    expect(
      matching(idsOf({ ".claude/settings.json": { hooks: { PreToolUse: gone } }, ".claude/settings.local.json": { disableAllHooks: true } }), "claude.hook."),
    ).toEqual([]);
  });

  test("Claude: a project false beats a user true", () => {
    const home = mkPinnedRoot("agentscan-drift-home-");
    write(home, ".claude/settings.json", json({ disableAllHooks: true }));
    withHome(home, () => {
      const root = project({ ".claude/settings.json": { hooks: { PreToolUse: gone } } });
      expect(matching(ruleIds(root, true), "claude.hook.")).toEqual([]);
      write(root, ".claude/settings.local.json", json({ disableAllHooks: false }));
      expect(ruleIds(root, true)).toContain("claude.hook.missing-script");
    });
  });

  test("Claude's switch says nothing about another tool's hooks", () => {
    const ids = idsOf({
      ".claude/settings.json": { disableAllHooks: true },
      ".gemini/settings.json": { hooks: { BeforeTool: gone } },
    });
    expect(ids).toContain("gemini.hook.missing-script");
  });

  test("Copilot: one version 1 file, and not its neighbour", () => {
    const flat = { sessionStart: [{ type: "command", bash: "./gone.sh" }] };
    expect(matching(idsOf({ ".github/hooks/a.json": { version: 1, disableAllHooks: true, hooks: flat } }), "copilot.hook.")).toEqual([]);
    expect(
      idsOf({
        ".github/hooks/a.json": { version: 1, disableAllHooks: true, hooks: flat },
        ".github/hooks/b.json": { version: 1, disableAllHooks: false, hooks: flat },
      }),
    ).toContain("copilot.hook.missing-script");
  });

  test("Qwen: disableAllHooks, and enabled: false on one handler", () => {
    expect(matching(idsOf({ ".qwen/settings.json": { disableAllHooks: true, hooks: { PreToolUse: gone } } }), "qwen.hook.")).toEqual([]);
    const entry = (enabled: boolean) => [{ hooks: [{ type: "command", command: "./gone.sh", enabled }] }];
    expect(matching(idsOf({ ".qwen/settings.json": { hooks: { PreToolUse: entry(false) } } }), "qwen.hook.")).toEqual([]);
    expect(idsOf({ ".qwen/settings.json": { hooks: { PreToolUse: entry(true) } } })).toContain("qwen.hook.missing-script");
  });
});

describe("disableAllHooks when the scan root is itself a plugin", () => {
  const gone = [{ hooks: [{ type: "command", command: "./gone.sh" }] }];

  test("the repository's own settings hooks stay switched off", () => {
    const files = { "hooks/hooks.json": { hooks: {} }, ".claude/settings.json": { disableAllHooks: true, hooks: { PreToolUse: gone } } };
    expect(matching(idsOf(files), "claude.hook.missing-script")).toEqual([]);
  });

  test("the plugin's own hooks, skills included, are still checked", () => {
    const off = { ".claude/settings.json": { disableAllHooks: true } };
    expect(idsOf({ ...off, "hooks/hooks.json": { hooks: { PreToolUse: gone } } })).toContain("claude.hook.missing-script");
    const skill = "---\nname: a\ndescription: Does a thing\nhooks:\n  PreToolUse:\n    - hooks:\n        - type: command\n          command: ./gone.sh\n---\nBody\n";
    const plugin = { "plugins/p/.claude-plugin/plugin.json": { name: "p" }, "plugins/p/skills/a/SKILL.md": skill };
    expect(idsOf({ ...off, ...plugin })).toContain("claude.hook.missing-script");
    expect(idsOf({ ...off, ".claude/skills/a/SKILL.md": skill })).not.toContain("claude.hook.missing-script");
  });
});

describe("Qwen hooks.disabled names a hook (docs/spec/qwen-hooks.md)", () => {
  const named = (name: string) => [{ hooks: [{ type: "command", name, command: "./gone.sh" }] }];
  const rule = "qwen.hook.missing-script";

  test("a project list switches off its own named hooks only", () => {
    const ids = (disabled: unknown[]) => idsOf({ ".qwen/settings.json": { hooks: { disabled, Stop: named("n") } } });
    expect(ids(["n"])).not.toContain(rule);
    expect(ids(["other", 1])).toContain(rule);
  });

  test("a user list reaches project hooks; a project list does not reach user hooks", () => {
    const home = mkPinnedRoot("agentscan-drift-home-");
    withHome(home, () => {
      write(home, ".qwen/settings.json", json({ hooks: { disabled: ["n"] } }));
      const root = project({ ".qwen/settings.json": { hooks: { Stop: named("n") } } });
      expect(ruleIds(root, true)).not.toContain(rule);
      expect(ruleIds(root)).toContain(rule);

      write(home, ".qwen/settings.json", json({ hooks: { Stop: named("n") } }));
      expect(ruleIds(project({ ".qwen/settings.json": { hooks: { disabled: ["n"] } } }), true)).toContain(rule);
    });
  });
});

describe("Factory hooksDisabled (docs/spec/factory-hooks.md)", () => {
  const gone = [{ hooks: [{ type: "command", command: "./gone.sh" }] }];
  const rule = "factory.hook.missing-script";

  test("true switches hooks off from any file of the directory", () => {
    expect(idsOf({ ".factory/hooks.json": { Stop: gone } })).toContain(rule);
    expect(idsOf({ ".factory/hooks.json": { hooksDisabled: true, Stop: gone } })).not.toContain(rule);
    for (const file of ["settings.json", "settings.local.json"]) {
      expect(idsOf({ ".factory/hooks.json": { Stop: gone }, [`.factory/${file}`]: { hooks: { hooksDisabled: true } } })).not.toContain(rule);
    }
    expect(idsOf({ ".factory/hooks/hooks.json": { hooksDisabled: true, Stop: gone } })).not.toContain(rule);
  });

  test("the legacy file does not count beside hooks.json, and a top-level settings key is not the switch", () => {
    expect(idsOf({ ".factory/hooks.json": { Stop: gone }, ".factory/hooks/hooks.json": { hooksDisabled: true } })).toContain(rule);
    expect(idsOf({ ".factory/hooks.json": { Stop: gone }, ".factory/settings.json": { hooksDisabled: true } })).toContain(rule);
  });

  test("the highest-precedence level that sets it decides", () => {
    const nested = (inner: unknown, outer: unknown) => {
      const root = project({ ".factory/hooks.json": { hooksDisabled: outer, Stop: gone }, "app/.factory/hooks.json": { hooksDisabled: inner } });
      return ruleIds(root, false, join(root, "app"));
    };
    expect(nested(false, true)).toContain(rule);
    expect(nested(true, false)).not.toContain(rule);

    const home = mkPinnedRoot("agentscan-drift-home-");
    write(home, ".factory/hooks.json", json({ hooksDisabled: true }));
    withHome(home, () => {
      expect(ruleIds(project({ ".factory/hooks.json": { Stop: gone } }), true)).not.toContain(rule);
      expect(ruleIds(project({ ".factory/hooks.json": { hooksDisabled: false, Stop: gone } }), true)).toContain(rule);
    });
  });
});

test("Kiro: SubagentStop, PermissionRequest and permissionRequest are known triggers (docs/spec/kiro-hooks.md)", () => {
  const ids = (trigger: string) =>
    idsOf({ ".kiro/hooks/a.json": { version: "v1", hooks: [{ name: "a", trigger, action: { type: "command", command: "echo" } }] } });
  for (const trigger of ["SubagentStop", "PermissionRequest", "permissionRequest"]) {
    expect(ids(trigger)).not.toContain("kiro.hook.unknown-event");
  }
  expect(ids("subagentStop")).toContain("kiro.hook.unknown-event");
});

describe("a word that is only partly quoted is one word, as in a shell", () => {
  const ids = (command: string, files: Record<string, unknown> = {}) =>
    idsOf({ ".claude/settings.json": { hooks: { Stop: [{ hooks: [{ type: "command", command }] }] } }, ...files });
  const script = { "my hooks/x.sh": "#!/bin/sh\n" };
  const rule = "claude.hook.missing-script";

  test("an existing script is not missing and a missing one is", () => {
    for (const command of [
      '"$CLAUDE_PROJECT_DIR"/my\' hooks\'/x.sh',
      '"$CLAUDE_PROJECT_DIR/my hooks"/x.sh',
      '"${CLAUDE_PROJECT_DIR}"/"my hooks"/x.sh --flag',
      'bash "$CLAUDE_PROJECT_DIR/my hooks"/x.sh',
    ]) {
      expect(ids(command)).toContain(rule);
      expect(ids(command, script)).not.toContain(rule);
    }
  });

  test("Qwen's variable behaves the same", () => {
    const qwen = (files: Record<string, unknown> = {}) =>
      idsOf({ ".qwen/settings.json": { hooks: { Stop: [{ hooks: [{ type: "command", command: '"$QWEN_PROJECT_DIR/.qwen"/hooks/x.sh' }] }] } }, ...files });
    expect(qwen()).toContain("qwen.hook.missing-script");
    expect(qwen({ ".qwen/hooks/x.sh": "#!/bin/sh\n" })).not.toContain("qwen.hook.missing-script");
  });
});

describe("Qwen Code hooks and skills (docs/spec/qwen-hooks.md)", () => {
  test("hooks.disabled is a list of switched-off hooks, not an event", () => {
    const root = project({
      ".qwen/settings.json": { hooks: { disabled: ["my-hook"], PreToolUse: [{ hooks: [{ type: "command", command: "echo ok" }] }] } },
    });
    expect(matching(ruleIds(root), "qwen.hook.")).toEqual([]);
    expect(findingsFor(root).facts.configErrors).toEqual([]);
  });

  test("frontmatter hooks in .qwen/skills use Qwen's events", () => {
    const skill = (event: string) =>
      idsOf({
        ".qwen/skills/todo/SKILL.md": `---\nname: todo\ndescription: Tracks todos\nhooks:\n  ${event}:\n    - hooks:\n        - type: command\n          command: echo ok\n---\nBody\n`,
      });
    expect(skill("TodoCreated").filter((id) => id.includes(".hook."))).toEqual([]);
    expect(skill("Nope").filter((id) => id.includes(".hook."))).toEqual(["qwen.hook.unknown-event"]);
  });

  test("QWEN_PROJECT_DIR resolves to the project root", () => {
    const files = { ".qwen/settings.json": { hooks: { Stop: [{ hooks: [{ type: "command", command: '"$QWEN_PROJECT_DIR"/.qwen/hooks/x.sh' }] }] } } };
    const plain = { ".qwen/settings.json": { hooks: { Stop: [{ hooks: [{ type: "command", command: "${QWEN_PROJECT_DIR}/.qwen/hooks/x.sh" }] }] } } };
    expect(idsOf(plain)).toContain("qwen.hook.missing-script");
    expect(idsOf({ ...plain, ".qwen/hooks/x.sh": "#!/bin/sh\n" })).not.toContain("qwen.hook.missing-script");
    expect(idsOf({ ...files, ".qwen/hooks/x.sh": "#!/bin/sh\n" })).not.toContain("qwen.hook.missing-script");
  });
});

describe("Factory hooks (docs/spec/factory-hooks.md)", () => {
  const body = json({ PreToolUse: [{ hooks: [{ type: "command", command: "echo ok" }] }] });

  test("comments, trailing commas, and a BOM are accepted", () => {
    for (const [rel, text] of [
      [".factory/hooks.json", `// guard\n${body}`],
      [".factory/hooks.json", `\uFEFF${body}`],
      [".factory/hooks/hooks.json", `/* legacy */ ${body}`],
      [".factory/settings.json", `{ "hooks": ${body}, /* c */ }`],
      [".factory/settings.local.json", `\uFEFF// c\n{ "hooks": ${body} }`],
    ] as const) {
      expect(findingsFor(project({ [rel]: text })).facts.configErrors).toEqual([]);
    }
  });

  test("broken JSON is still reported, and mcp.json stays strict", () => {
    expect(idsOf({ ".factory/hooks.json": "{ nope" })).toContain("config.unreadable");
    expect(idsOf({ ".factory/mcp.json": '// c\n{ "mcpServers": {} }' })).toContain("config.unreadable");
  });

  test("a %NAME% path is a cmd.exe variable, not a relative path", () => {
    const hook = (command: string) => idsOf({ ".factory/hooks.json": { Stop: [{ hooks: [{ type: "command", command }] }] } });
    expect(hook("python %FACTORY_PROJECT_DIR%/hooks/x.py")).not.toContain("factory.hook.missing-script");
    expect(hook("python hooks/x.py")).toContain("factory.hook.missing-script");
  });
});

describe("MCP interpolation and launch", () => {
  const literal = "mcp.literal-credential";

  test("${env:api-key} and ${command:id} are references, not literals", () => {
    for (const value of ["${env:api-key}", "${command:ext.getKey}"]) {
      expect(matching(idsOf({ ".vscode/mcp.json": { servers: { a: { command: "npx", env: { API_KEY: value } } } } }), "mcp.literal")).toEqual([]);
    }
    expect(matching(idsOf({ ".vscode/mcp.json": { servers: { a: { command: "npx", env: { API_KEY: "plain-value" } } } } }), "mcp.literal")).toEqual(["mcp.literal-env"]);
  });

  test("${amp:id-token} is Amp's placeholder and nobody else's", () => {
    const server = { a: { url: "https://example.test/mcp", type: "http", headers: { Authorization: "Bearer ${amp:id-token}" } } };
    expect(idsOf({ ".amp/settings.json": { "amp.mcpServers": server } })).not.toContain(literal);
    expect(idsOf({ ".mcp.json": { mcpServers: server } })).toContain(literal);
    const other = { a: { url: "https://example.test/mcp", headers: { Authorization: "Bearer ${amp:other}" } } };
    expect(idsOf({ ".amp/settings.json": { "amp.mcpServers": other } })).toContain(literal);
  });

  test("a Gemini entry that only overrides an extension's server needs no launch field", () => {
    const gemini = (entry: unknown) => idsOf({ ".gemini/settings.json": { mcpServers: { "google-workspace": entry } } });
    expect(gemini({ excludeTools: ["x"] })).not.toContain("gemini.mcp.no-launch");
    expect(gemini({ timeout: 1000, trust: true })).not.toContain("gemini.mcp.no-launch");
    expect(gemini({ cwd: "." })).not.toContain("gemini.mcp.no-launch");
    expect(gemini({ authProviderType: "service_account_impersonation", targetAudience: "a", targetServiceAccount: "b" })).not.toContain("gemini.mcp.no-launch");
    expect(gemini({ headers: { "X-Team": "a" } })).toContain("gemini.mcp.no-launch");
    expect(gemini({})).toContain("gemini.mcp.no-launch");
    expect(gemini({ comand: "npx" })).toContain("gemini.mcp.no-launch");
  });
});

describe("MCP servers that are switched off", () => {
  test("Devin and Antigravity: disabled: true skips launch checks, not secret checks", () => {
    for (const rel of [".devin/mcp_config.json", ".agents/mcp_config.json"]) {
      const ids = (extra: object) => idsOf({ [rel]: { mcpServers: { a: { command: "./gone", ...extra } } } });
      expect(ids({ disabled: true })).not.toContain("mcp.command-missing");
      expect(ids({ disabled: false })).toContain("mcp.command-missing");
      expect(ids({ disabled: true, env: { API_KEY: "plain-value" } })).toContain("mcp.literal-env");
    }
    expect(idsOf({ ".devin/mcp_config.local.json": { mcpServers: { a: { disabled: true } } } })).not.toContain("devin.mcp.no-launch");
  });

  test("Gemini: mcp.excluded and mcp.allowed decide which servers connect", () => {
    const ids = (mcp: unknown) => idsOf({ ".gemini/settings.json": { mcp, mcpServers: { a: { command: "./gone" } } } });
    expect(ids({ excluded: ["a"] })).not.toContain("mcp.command-missing");
    expect(ids({ allowed: ["b"] })).not.toContain("mcp.command-missing");
    expect(ids({ allowed: ["a"] })).toContain("mcp.command-missing");
    expect(ids({ excluded: ["b"] })).toContain("mcp.command-missing");
  });
});

describe("MCP servers switched off in Codex, OpenCode, Factory, Zed, and Qwen files", () => {
  const rule = "mcp.command-missing";
  const secret = { API_KEY: "plain-value" };
  type Case = [string, (extra: object) => Record<string, unknown>, object, object];
  const cases: Case[] = [
    ["Factory", (extra) => ({ ".factory/mcp.json": { mcpServers: { a: { type: "stdio", command: "./gone", ...extra } } } }), { disabled: true }, { disabled: false }],
    ["Zed", (extra) => ({ ".zed/settings.json": { context_servers: { a: { command: "./gone", ...extra } } } }), { enabled: false }, { enabled: true }],
    ["OpenCode V2", (extra) => ({ "opencode.json": { mcp: { servers: { a: { type: "local", command: ["./gone"], ...extra } } } } }), { disabled: true }, { enabled: false }],
    ["OpenCode V1", (extra) => ({ "opencode.json": { mcp: { a: { type: "local", command: ["./gone"], ...extra } } } }), { enabled: false }, { disabled: true }],
  ];

  for (const [tool, files, off, on] of cases) {
    test(`${tool}: launch checks are skipped, secret checks are not`, () => {
      expect(idsOf(files(off))).not.toContain(rule);
      expect(idsOf(files(on))).toContain(rule);
      expect(idsOf(files({ ...off, env: secret }))).toContain("mcp.literal-env");
    });
  }

  test("Codex: enabled = false", () => {
    const ids = (enabled: boolean, env = "") =>
      idsOf({ ".codex/config.toml": `[mcp_servers.a]\ncommand = "./gone"\nenabled = ${enabled}\n${env}` });
    expect(ids(false)).not.toContain(rule);
    expect(ids(true)).toContain(rule);
    expect(ids(false, 'env = { API_KEY = "plain-value" }\n')).toContain("mcp.literal-env");
  });

  test("an entry with no launch field is not reported either", () => {
    expect(idsOf({ ".zed/settings.json": { context_servers: { a: { enabled: false } } } })).not.toContain("zed.mcp.no-launch");
    expect(idsOf({ ".factory/mcp.json": { mcpServers: { a: { disabled: true } } } })).not.toContain("factory.mcp.no-launch");
    expect(matching(idsOf({ "opencode.json": { mcp: { servers: { a: { disabled: true } } } } }), "opencode.mcp.")).toEqual([]);
  });

  test("Qwen: mcp.excluded and mcp.allowed take * and ?, and excluded wins", () => {
    const ids = (mcp: unknown, server: object = { command: "./gone" }) => idsOf({ ".qwen/settings.json": { mcp, mcpServers: { "a.b1": server } } });
    for (const off of [{ excluded: ["a*"] }, { excluded: ["*b?"] }, { excluded: ["a.b1"] }, { allowed: ["b*"] }, { allowed: ["*"], excluded: ["a*1"] }]) {
      expect(ids(off)).not.toContain(rule);
    }
    for (const on of [{ excluded: ["a?"] }, { excluded: ["A*"] }, { excluded: ["aXb1", "a.b", "b*"] }, { allowed: ["a.??"] }, { allowed: ["*b*"] }, {}]) {
      expect(ids(on)).toContain(rule);
    }
    expect(ids({ allowed: ["b"] }, { timeout: 2 })).not.toContain("qwen.mcp.no-launch");
    expect(ids({ excluded: ["*"] }, { command: "npx", env: secret })).toContain("mcp.literal-env");
  });

  test("Gemini's lists stay exact names", () => {
    expect(idsOf({ ".gemini/settings.json": { mcp: { excluded: ["a*"] }, mcpServers: { ab: { command: "./gone" } } } })).toContain(rule);
  });

  test("budget.mcp leaves switched-off servers out and keeps shadowed ones", () => {
    const servers = (extra: object) => Object.fromEntries(Array.from({ length: 7 }, (_, i) => [`s${i}`, { command: "npx", ...extra }]));
    expect(idsOf({ ".factory/mcp.json": { mcpServers: servers({ disabled: true }) } })).not.toContain("budget.mcp");
    expect(idsOf({ ".factory/mcp.json": { mcpServers: servers({}) } })).toContain("budget.mcp");

    const toml = Array.from({ length: 4 }, (_, i) => `[mcp_servers.s${i}]\ncommand = "npx"\n`).join("");
    const root = project({ ".grok/config.toml": toml, "app/.grok/config.toml": toml });
    expect(ruleIds(root, false, join(root, "app"))).toContain("budget.mcp");
  });
});

describe("skills", () => {
  const md = (name: string, description: string, extra = "") => `---\nname: ${name}\ndescription: ${description}\n${extra}---\nBody\n`;

  test("Kilo names a skill by frontmatter, not by folder", () => {
    const rule = "agent-skills.skill.name-does-not-match-directory";
    expect(idsOf({ ".kilo/skills/folder/SKILL.md": md("other", "Does a thing") })).not.toContain(rule);
    expect(idsOf({ ".agents/skills/folder/SKILL.md": md("other", "Does a thing") })).toContain(rule);
  });

  test("Junie truncates a long description; it does not reject the skill", () => {
    const long = "d".repeat(1025);
    const severity = (rel: string) =>
      findings(project({ [rel]: md("long", long) })).find((f) => f.ruleId === "agent-skills.skill.description-too-long")?.severity;
    expect(severity(".junie/skills/long/SKILL.md")).toBe("warning");
    expect(severity(".agents/skills/long/SKILL.md")).toBe("error");
  });

  test("disable-model-invocation keeps a Claude description out of context", () => {
    const pair = (extra: string) =>
      idsOf({ ".claude/skills/a/SKILL.md": md("a", "Same text", extra), ".claude/skills/b/SKILL.md": md("b", "Same text", extra) });
    expect(pair("")).toContain("skill.duplicate-description");
    for (const value of ["true", "Yes", "on", "1"]) {
      expect(pair(`disable-model-invocation: ${value}\n`)).not.toContain("skill.duplicate-description");
    }
    expect(pair("disable-model-invocation: false\n")).toContain("skill.duplicate-description");

    const big = (extra: string) =>
      idsOf(Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`.claude/skills/s${i}/SKILL.md`, md(`s${i}`, `${i}`.padEnd(1000, "x"), extra)])));
    expect(big("")).toContain("skill.description-budget");
    expect(big("disable-model-invocation: true\n")).not.toContain("skill.description-budget");
  });

  test("a Claude skill without frontmatter is said to load, not to be unmatchable", () => {
    const finding = findings(project({ ".claude/skills/a/SKILL.md": "Do the thing\n" })).find((f) => f.ruleId === "claude.skill.missing-frontmatter");
    expect(finding?.reason).toContain("first non-empty line");
    expect(finding?.reason).not.toContain("cannot be matched");
  });
});

test("windsurf.rule.missing-trigger is advice: the page says a file can declare a trigger", () => {
  const finding = findings(project({ ".windsurf/rules/a.md": "Use tabs.\n" })).find((f) => f.ruleId === "windsurf.rule.missing-trigger");
  expect(finding?.severity).toBe("info");
  expect(finding?.provenance).toBe("vendor-recommendation");
  expect(finding?.reason).not.toContain("Each workspace rule declares");
});
