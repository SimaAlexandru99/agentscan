import { describe, expect, test } from "bun:test";
import { scanContext, tmpProject, write } from "../helpers/tmp";
import { analyze } from "../../src/analyze";
import { defaultConfig } from "../../src/config/schema";
import { extractFacts } from "../../src/discover/extract";
import { ruleIds } from "../helpers/scan";

describe("MCP uses: is Continue-only", () => {
  test("Claude uses-only -> claude.mcp.no-launch", () => {
    const root = tmpProject("agentscan-uses-claude-");
    write(
      root,
      ".mcp.json",
      JSON.stringify({ mcpServers: { docs: { uses: "continuedev/continue-docs-mcp" } } }),
    );
    const facts = extractFacts(scanContext(root), defaultConfig);
    expect(facts.mcp[0]!.launchKind).toBe("no-launch");
    expect(ruleIds(root)).toContain("claude.mcp.no-launch");
    expect(
      analyze({ dir: root }).findings.find((finding) => finding.ruleId === "claude.mcp.no-launch")!
        .message,
    ).not.toContain("uses");
  });

  test("VS Code uses-only -> vscode.mcp.no-launch", () => {
    const root = tmpProject("agentscan-uses-vscode-");
    write(
      root,
      ".vscode/mcp.json",
      JSON.stringify({ servers: { docs: { uses: "continuedev/continue-docs-mcp" } } }),
    );
    expect(ruleIds(root)).toContain("vscode.mcp.no-launch");
  });

  test("Cursor uses-only -> cursor.mcp.no-launch", () => {
    const root = tmpProject("agentscan-uses-cursor-");
    write(
      root,
      ".cursor/mcp.json",
      JSON.stringify({ mcpServers: { docs: { uses: "continuedev/continue-docs-mcp" } } }),
    );
    expect(ruleIds(root)).toContain("cursor.mcp.no-launch");
  });

  test("Codex uses-only -> codex.mcp.no-launch", () => {
    const root = tmpProject("agentscan-uses-codex-");
    write(root, ".codex/config.toml", `[mcp_servers.docs]\nuses = "continuedev/continue-docs-mcp"\n`);
    expect(ruleIds(root)).toContain("codex.mcp.no-launch");
  });

  test("Continue uses-only -> no continue.mcp.no-launch", () => {
    const root = tmpProject("agentscan-uses-continue-");
    write(
      root,
      ".continue/mcpServers/docs.yaml",
      "name: Continue Docs\nuses: continuedev/continue-docs-mcp\n",
    );
    const facts = extractFacts(scanContext(root), defaultConfig);
    expect(facts.mcp[0]!.launchKind).toBe("registry-reference");
    expect(ruleIds(root)).not.toContain("continue.mcp.no-launch");
  });

  test("Continue copied JSON mcpServers block in .continue/mcpServers/ is parsed as MCP", () => {
    const root = tmpProject("agentscan-continue-json-copy-");
    write(
      root,
      ".continue/mcpServers/copied.json",
      JSON.stringify({ mcpServers: { docs: { command: "npx", args: ["-y", "docs"] } } }),
    );
    const analysis = analyze({ dir: root });
    expect(analysis.facts.configErrors).toEqual([]);
    expect(analysis.facts.mcp.map((s) => s.name)).toEqual(["docs"]);
  });
});
