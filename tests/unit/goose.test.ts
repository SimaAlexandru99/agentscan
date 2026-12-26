import { describe, expect, test } from "bun:test";
import { mkPinnedProject, mkPinnedRoot, write } from "../helpers/tmp";
import { findingsFor } from "../helpers/scan";
import { withHome } from "../helpers/env";

describe("Goose extensions in ~/.config/goose/config.yaml (docs/spec/goose-mcp.md)", () => {
  test("stdio and streamable_http normalise to MCP facts; only under --global", () => {
    const home = mkPinnedRoot("agentscan-goose-home-");
    write(
      home,
      ".config/goose/config.yaml",
      [
        "GOOSE_PROVIDER: openai",
        "extensions:",
        "  developer: { type: builtin, enabled: true, name: developer }",
        "  filesystem:",
        "    type: stdio",
        "    enabled: true",
        "    cmd: ./missing-server",
        "    args: [\"/tmp\"]",
        "    envs: { GITHUB_TOKEN: \"literal-value\" }",
        "  remote-tools: { type: streamable_http, enabled: true, uri: \"https://example.com/mcp\", headers: {} }",
        "  remote-secret: { type: streamable_http, enabled: true, uri: \"https://example.com/mcp2\", envs: { API_KEY: \"literal-secret\" } }",
        "  old-sse: { type: sse, enabled: true, uri: \"https://example.com/sse\" }",
        "  off: { type: sse, enabled: false }",
        "  nocmd: { type: stdio, enabled: true }",
      ].join("\n"),
    );
    const project = mkPinnedProject("agentscan-goose-project-");
    withHome(home, () => {
      expect(findingsFor(project).facts.mcp.some((s) => s.sourceProvider === "goose")).toBe(false);
      const { facts, findings } = findingsFor(project, true);
      const goose = facts.mcp.filter((s) => s.sourceProvider === "goose");
      expect(goose.map((s) => s.name).sort()).toEqual(["filesystem", "old-sse", "remote-secret", "remote-tools"]);
      const ids = findings.map((f) => `${f.ruleId}:${f.subject}`);
      expect(ids.filter((id) => id.startsWith("goose.mcp.no-launch"))).toEqual([expect.stringContaining("mcp:old-sse@")]);
      expect(ids.some((id) => id.startsWith("mcp.command-missing") && id.includes("mcp:filesystem@"))).toBe(true);
      expect(ids.some((id) => id.startsWith("mcp.literal-env") && id.includes("mcp:filesystem@"))).toBe(true);
      expect(ids.some((id) => id.startsWith("mcp.literal-env") && id.includes("mcp:remote-secret@"))).toBe(true);
      expect(facts.configErrors).toEqual([]);
    });
  });

  test("a switched-off extension gets secret checks, not launch checks or a budget slot", () => {
    const home = mkPinnedRoot("agentscan-goose-off-");
    const off = Array.from({ length: 7 }, (_, i) => `  s${i}: { type: stdio, enabled: false, cmd: ./gone, envs: { API_KEY: plain-value } }`);
    const remote = "  r: { type: streamable_http, enabled: false, uri: \"https://example.com/mcp\", headers: { Authorization: plain-value } }";
    write(home, ".config/goose/config.yaml", ["extensions:", ...off, remote, "  old: { type: sse, enabled: false }"].join("\n"));
    const project = mkPinnedProject("agentscan-goose-off-project-");
    withHome(home, () => {
      const ids = findingsFor(project, true).findings.map((f) => f.ruleId).filter((id) => id.includes("mcp"));
      expect(ids.sort()).toEqual([...Array.from({ length: 7 }, () => "mcp.literal-env"), "mcp.literal-credential"].sort());
    });
  });
});
