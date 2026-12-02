/**
 * Every vendor page a rule cites, with the date its capture was last read.
 *
 * The one place a cited URL is written: `STRUCTURAL_CHECKS` sources,
 * `scripts/spec-surfaces.ts` and `scripts/spec-drift.ts` all read it from here.
 * `scripts/spec-hashes.json` is keyed by these URLs, so changing one is a
 * baseline change, not a rename.
 */
export type SpecPage = { url: string; lastVerified: string };

export const SPEC_PAGES = {
  agentSkills: { url: "https://agentskills.io/specification", lastVerified: "2026-11-14" },
  claudeHooks: { url: "https://code.claude.com/docs/en/hooks", lastVerified: "2026-12-02" },
  claudeSubagents: { url: "https://code.claude.com/docs/en/sub-agents", lastVerified: "2026-12-02" },
  claudeSkills: { url: "https://code.claude.com/docs/en/skills", lastVerified: "2026-12-02" },
  claudeMcp: { url: "https://code.claude.com/docs/en/mcp", lastVerified: "2026-12-02" },
  claudeMemory: { url: "https://code.claude.com/docs/en/memory", lastVerified: "2026-12-01" },
  opencodeMcp: { url: "https://opencode.ai/v2/docs/mcp-servers", lastVerified: "2026-12-01" },
  copilotHooks: { url: "https://docs.github.com/en/copilot/reference/hooks-reference", lastVerified: "2026-12-01" },
  grokHooks: { url: "https://docs.x.ai/build/features/hooks", lastVerified: "2026-12-01" },
  grokMcp: { url: "https://docs.x.ai/build/features/mcp-servers", lastVerified: "2026-12-01" },
  grokSkills: { url: "https://docs.x.ai/build/features/skills-plugins-marketplaces", lastVerified: "2026-12-01" },
  commandcodeHooks: { url: "https://commandcode.ai/docs/hooks", lastVerified: "2026-12-02" },
  commandcodeMcp: { url: "https://commandcode.ai/docs/mcp", lastVerified: "2026-12-02" },
  commandcodeAgents: { url: "https://commandcode.ai/docs/agents", lastVerified: "2026-12-01" },
  kiroHooks: { url: "https://kiro.dev/docs/hooks/", lastVerified: "2026-12-01" },
  kiroHooksV1: { url: "https://kiro.dev/docs/ide/whats-new-v1/hooks/", lastVerified: "2026-12-01" },
  geminiHooks: { url: "https://geminicli.com/docs/hooks/", lastVerified: "2026-09-03" },
  geminiMcp: { url: "https://github.com/google-gemini/gemini-cli/blob/main/docs/tools/mcp-server.md", lastVerified: "2026-11-14" },
  vscodeHooks: { url: "https://code.visualstudio.com/docs/agents/reference/hooks-reference", lastVerified: "2026-12-02" },
  vscodeMcp: { url: "https://code.visualstudio.com/docs/agents/reference/mcp-configuration", lastVerified: "2026-12-02" },
  copilotCliConfigDir: { url: "https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-config-dir-reference", lastVerified: "2026-12-01" },
  windsurfCascadeRules: { url: "https://docs.devin.ai/windsurf/plugins/cascade/memories", lastVerified: "2026-12-02" },
  windsurfRules: { url: "https://docs.windsurf.com/windsurf/cascade/memories", lastVerified: "2026-12-02" },
  windsurfMcp: { url: "https://docs.windsurf.com/windsurf/cascade/mcp", lastVerified: "2026-11-14" },
  windsurfHooks: { url: "https://docs.devin.ai/desktop/cascade/hooks", lastVerified: "2026-11-14" },
  cursorHooks: { url: "https://cursor.com/docs/hooks", lastVerified: "2026-12-01" },
  cursorRules: { url: "https://cursor.com/docs/rules", lastVerified: "2026-12-01" },
  cursorMcp: { url: "https://cursor.com/docs/context/mcp", lastVerified: "2026-12-01" },
  continueMcp: { url: "https://docs.continue.dev/customize/deep-dives/mcp", lastVerified: "2026-12-02" },
  codexMcp: { url: "https://learn.chatgpt.com/docs/extend/mcp", lastVerified: "2026-12-01" },
  codexAgentsMd: { url: "https://learn.chatgpt.com/docs/agent-configuration/agents-md", lastVerified: "2026-11-14" },
  codexHooks: { url: "https://learn.chatgpt.com/docs/hooks", lastVerified: "2026-12-01" },
  codexAgents: { url: "https://learn.chatgpt.com/docs/agent-configuration/subagents", lastVerified: "2026-12-01" },
  antigravityMcp: { url: "https://antigravity.google/docs/mcp", lastVerified: "2026-12-02" },
  antigravityHooks: { url: "https://antigravity.google/docs/hooks", lastVerified: "2026-12-01" },
  antigravityRules: { url: "https://antigravity.google/docs/rules", lastVerified: "2026-12-01" },
  devinHooks: { url: "https://docs.devin.ai/cli/extensibility/hooks/overview", lastVerified: "2026-11-14" },
  devinMcp: { url: "https://docs.devin.ai/cli/extensibility/mcp/configuration", lastVerified: "2026-11-14" },
  zedMcp: { url: "https://zed.dev/docs/ai/mcp", lastVerified: "2026-11-14" },
  ampMcp: { url: "https://ampcode.com/docs/customize/mcp", lastVerified: "2026-12-01" },
  claudeDesktopMcp: { url: "https://modelcontextprotocol.io/docs/develop/connect-local-servers", lastVerified: "2026-12-01" },
  claudeDesktopExtensions: {
    url: "https://raw.githubusercontent.com/anthropics/mcpb/main/MANIFEST.md",
    lastVerified: "2026-11-14",
  },
  qwenHooks: { url: "https://qwenlm.github.io/qwen-code-docs/en/users/features/hooks/", lastVerified: "2026-11-14" },
  qwenMcp: { url: "https://qwenlm.github.io/qwen-code-docs/en/users/features/mcp/", lastVerified: "2026-11-14" },
  factoryHooks: { url: "https://docs.factory.com/harness/hooks", lastVerified: "2026-12-01" },
  factoryMcp: { url: "https://docs.factory.com/harness/mcp", lastVerified: "2026-12-01" },
  factoryAgents: { url: "https://docs.factory.com/harness/subagents", lastVerified: "2026-12-01" },
  gooseMcp: { url: "https://goose-docs.ai/docs/guides/config-files/", lastVerified: "2026-12-01" },
  // No rule cites this page; `spec:check` reads VS Code hook event names from it.
  vscodeHooksGuide: { url: "https://code.visualstudio.com/docs/agent-customization/hooks", lastVerified: "2026-12-02" },
} as const satisfies Record<string, SpecPage>;
