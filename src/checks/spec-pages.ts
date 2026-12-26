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
  agentSkills: { url: "https://agentskills.io/specification", lastVerified: "2026-12-26" },
  claudeHooks: { url: "https://code.claude.com/docs/en/hooks", lastVerified: "2026-12-26" },
  claudeSubagents: { url: "https://code.claude.com/docs/en/sub-agents", lastVerified: "2026-12-26" },
  claudeSkills: { url: "https://code.claude.com/docs/en/skills", lastVerified: "2026-12-26" },
  claudeMcp: { url: "https://code.claude.com/docs/en/mcp", lastVerified: "2026-12-26" },
  claudeMemory: { url: "https://code.claude.com/docs/en/memory", lastVerified: "2026-12-26" },
  opencodeMcp: { url: "https://opencode.ai/docs/mcp-servers/", lastVerified: "2026-12-26" },
  copilotHooks: { url: "https://docs.github.com/en/copilot/reference/hooks-reference", lastVerified: "2026-12-26" },
  grokHooks: { url: "https://docs.grok.com/build/features/hooks", lastVerified: "2026-12-26" },
  grokMcp: { url: "https://docs.grok.com/build/features/mcp-servers", lastVerified: "2026-12-26" },
  grokSkills: { url: "https://docs.grok.com/build/features/skills-plugins-marketplaces", lastVerified: "2026-12-26" },
  commandcodeHooks: { url: "https://commandcode.ai/docs/hooks", lastVerified: "2026-12-26" },
  commandcodeMcp: { url: "https://commandcode.ai/docs/mcp", lastVerified: "2026-12-26" },
  commandcodeAgents: { url: "https://commandcode.ai/docs/agents", lastVerified: "2026-12-26" },
  kiroHooks: { url: "https://kiro.dev/docs/hooks/", lastVerified: "2026-12-26" },
  kiroHooksV1: { url: "https://kiro.dev/docs/ide/whats-new-v1/hooks/", lastVerified: "2026-12-26" },
  geminiHooks: { url: "https://geminicli.com/docs/hooks/", lastVerified: "2026-12-26" },
  geminiMcp: { url: "https://github.com/google-gemini/gemini-cli/blob/main/docs/tools/mcp-server.md", lastVerified: "2026-12-26" },
  vscodeHooks: { url: "https://code.visualstudio.com/docs/agents/reference/hooks-reference", lastVerified: "2026-12-26" },
  vscodeMcp: { url: "https://code.visualstudio.com/docs/agents/reference/mcp-configuration", lastVerified: "2026-12-26" },
  copilotCliConfigDir: { url: "https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-config-dir-reference", lastVerified: "2026-12-26" },
  windsurfCascadeRules: { url: "https://docs.devin.ai/windsurf/plugins/cascade/memories", lastVerified: "2026-12-26" },
  windsurfRules: { url: "https://docs.devin.ai/desktop/devin-local/customizations", lastVerified: "2026-12-26" },
  windsurfMcp: { url: "https://docs.devin.ai/windsurf/plugins/cascade/mcp", lastVerified: "2026-12-26" },
  // Gone: this address redirects to the Devin Local customizations page, which has no Cascade hook
  // contract. The capture is the last published text, so the date stays at its last read.
  windsurfHooks: { url: "https://docs.devin.ai/desktop/cascade/hooks", lastVerified: "2026-11-14" },
  cursorHooks: { url: "https://docs.grok.com/build/agents-window/hooks", lastVerified: "2026-12-26" },
  cursorRules: { url: "https://docs.grok.com/build/agents-window/rules", lastVerified: "2026-12-26" },
  cursorMcp: { url: "https://docs.grok.com/build/agents-window/mcp", lastVerified: "2026-12-26" },
  continueMcp: { url: "https://docs.continue.dev/customize/deep-dives/mcp", lastVerified: "2026-12-26" },
  codexMcp: { url: "https://learn.chatgpt.com/docs/extend/mcp", lastVerified: "2026-12-26" },
  codexAgentsMd: { url: "https://learn.chatgpt.com/docs/agent-configuration/agents-md", lastVerified: "2026-12-26" },
  codexHooks: { url: "https://learn.chatgpt.com/docs/hooks", lastVerified: "2026-12-26" },
  codexAgents: { url: "https://learn.chatgpt.com/docs/agent-configuration/subagents", lastVerified: "2026-12-26" },
  antigravityMcp: { url: "https://antigravity.google/docs/mcp", lastVerified: "2026-12-26" },
  antigravityHooks: { url: "https://antigravity.google/docs/hooks", lastVerified: "2026-12-26" },
  antigravityRules: { url: "https://antigravity.google/docs/rules", lastVerified: "2026-12-26" },
  devinHooks: { url: "https://docs.devin.ai/cli/extensibility/hooks/overview", lastVerified: "2026-12-26" },
  devinMcp: { url: "https://docs.devin.ai/cli/extensibility/mcp/configuration", lastVerified: "2026-12-26" },
  zedMcp: { url: "https://zed.dev/docs/ai/mcp", lastVerified: "2026-12-26" },
  ampMcp: { url: "https://ampcode.com/docs/customize/mcp", lastVerified: "2026-12-26" },
  claudeDesktopMcp: { url: "https://modelcontextprotocol.io/docs/develop/connect-local-servers", lastVerified: "2026-12-26" },
  claudeDesktopExtensions: {
    url: "https://raw.githubusercontent.com/anthropics/mcpb/main/MANIFEST.md",
    lastVerified: "2026-12-26",
  },
  qwenHooks: { url: "https://qwenlm.github.io/qwen-code-docs/en/users/features/hooks/", lastVerified: "2026-12-26" },
  qwenMcp: { url: "https://qwenlm.github.io/qwen-code-docs/en/users/features/mcp/", lastVerified: "2026-12-26" },
  factoryHooks: { url: "https://docs.factory.com/harness/hooks", lastVerified: "2026-12-26" },
  factoryMcp: { url: "https://docs.factory.com/harness/mcp", lastVerified: "2026-12-26" },
  factoryAgents: { url: "https://docs.factory.com/harness/subagents", lastVerified: "2026-12-26" },
  gooseMcp: { url: "https://goose-docs.ai/docs/guides/config-files/", lastVerified: "2026-12-26" },
  // No rule cites this page; `spec:check` reads VS Code hook event names from it.
  vscodeHooksGuide: { url: "https://code.visualstudio.com/docs/agent-customization/hooks", lastVerified: "2026-12-26" },
} as const satisfies Record<string, SpecPage>;
