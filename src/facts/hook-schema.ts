export type HookDefect =
  | "invalid-group"
  | "command-without-command"
  | "http-without-url"
  | "mcp-tool-without-server-or-tool"
  | "prompt-without-prompt"
  | "unknown-handler-type"
  | "incompatible-handler";

/**
 * Why an entry is defective, when a profile words it differently: a non-string
 * Command Code matcher, or which part of a Kiro file is missing. Kiro file-level
 * facts use a synthetic event name, so the message must not claim a missing
 * `hooks` array when the array is present. See docs/spec/kiro-hooks.md.
 */
export type HookDefectDetail =
  | "matcher-not-string"
  | "missing-version"
  | "missing-hooks"
  | "missing-version-and-hooks"
  | "entry";

export type HookHandlerType = "command" | "http" | "mcp_tool" | "prompt" | "agent";

/** Copilot CLI handler `type` values. See docs/spec/copilot-hooks.md. */
export const COPILOT_HANDLER_TYPES = new Set(["command", "http", "prompt"]);

/** Source: docs/spec/hook-events.md (read 2026-12-26) */
export const KNOWN_HOOK_EVENTS = new Set([
  "SessionStart",
  "Setup",
  "UserPromptSubmit",
  "UserPromptExpansion",
  "PreSkillShellCommand",
  "PreToolUse",
  "PermissionRequest",
  "PermissionDenied",
  "PostToolUse",
  "PostToolUseFailure",
  "PostToolBatch",
  "Notification",
  "MessageDisplay",
  "SubagentStart",
  "SubagentStop",
  "TaskCreated",
  "TaskCompleted",
  "Stop",
  "StopFailure",
  "Interrupt",
  "TeammateIdle",
  "InstructionsLoaded",
  "ConfigChange",
  "CwdChanged",
  "DirectoryAdded",
  "FileChanged",
  "WorktreeCreate",
  "WorktreeRemove",
  "PreCompact",
  "PostCompact",
  "Elicitation",
  "ElicitationResult",
  "SessionEnd",
  "PreModelSwitch",
  "PostModelSwitch",
]);

/** Source: docs/spec/vscode-hooks.md (read 2026-08-31) */
export const VSCODE_HOOK_EVENTS = new Set([
  "SessionStart",
  "UserPromptSubmit",
  "PreToolUse",
  "PostToolUse",
  "PreCompact",
  "SubagentStart",
  "SubagentStop",
  "Stop",
]);

/**
 * Copilot CLI camelCase names that map onto the VS Code event set.
 * Source: docs/spec/copilot-hooks.md (read 2026-08-31)
 */
export const COPILOT_TO_VSCODE_EVENT: Readonly<Record<string, string>> = {
  sessionStart: "SessionStart",
  userPromptSubmitted: "UserPromptSubmit",
  preToolUse: "PreToolUse",
  postToolUse: "PostToolUse",
  preCompact: "PreCompact",
  subagentStart: "SubagentStart",
  subagentStop: "SubagentStop",
  agentStop: "Stop",
};

/**
 * A `.github/hooks` file without `version`: "Local accepts PascalCase and
 * Copilot event aliases in hook files". Only aliases with a Local counterpart
 * are listed. Source: docs/spec/vscode-hooks.md (read 2026-12-26)
 */
export const VSCODE_LOCAL_HOOK_EVENTS = new Set([
  ...VSCODE_HOOK_EVENTS,
  ...Object.keys(COPILOT_TO_VSCODE_EVENT),
]);

/** Copilot-only events. Not valid on native VS Code files. */
export const COPILOT_ONLY_EVENTS = new Set([
  "sessionEnd",
  "errorOccurred",
  "notification",
  "permissionRequest",
  "postToolUseFailure",
  "userPromptTransformed",
]);

/**
 * PascalCase spellings the Copilot hooks reference documents for Copilot-only
 * events in its "VS Code compatible format" (`sessionEnd` / `SessionEnd`,
 * `postToolUseFailure` / `PostToolUseFailure`, `errorOccurred` / `ErrorOccurred`,
 * and the "PascalCase `PermissionRequest`" matcher note). These are not native
 * VS Code events, so they stay out of `VSCODE_HOOK_EVENTS`.
 * Source: docs/spec/copilot-hooks.md (read 2026-09-02)
 */
export const COPILOT_PASCAL_ALIASES: Readonly<Record<string, string>> = {
  SessionEnd: "sessionEnd",
  PostToolUseFailure: "postToolUseFailure",
  ErrorOccurred: "errorOccurred",
  PermissionRequest: "permissionRequest",
};

export const COPILOT_HOOK_EVENTS = new Set([
  ...VSCODE_HOOK_EVENTS,
  ...Object.keys(COPILOT_TO_VSCODE_EVENT),
  ...COPILOT_ONLY_EVENTS,
  ...Object.keys(COPILOT_PASCAL_ALIASES),
]);

/**
 * Claude events that accept every handler type (command, http, mcp_tool, prompt, agent).
 * Source: docs/spec/hook-events.md (read 2026-08-31)
 */
const CLAUDE_ALL_HANDLER_EVENTS = new Set([
  "PermissionDenied",
  "PostToolBatch",
  "PostToolUse",
  "PostToolUseFailure",
  "PreToolUse",
  "Stop",
  "SubagentStop",
  "TaskCompleted",
  "TaskCreated",
  "TeammateIdle",
  "UserPromptExpansion",
  "UserPromptSubmit",
]);

/** hooks.md (2026-11-14): an `agent` hook on PermissionRequest is skipped. */
const CLAUDE_NO_AGENT_EVENTS = new Set(["PermissionRequest"]);

/** Claude events that accept command, http, and mcp_tool only. */
const CLAUDE_COMMAND_HTTP_MCP_EVENTS = new Set([
  "ConfigChange",
  "CwdChanged",
  "DirectoryAdded",
  "Elicitation",
  "ElicitationResult",
  "FileChanged",
  "InstructionsLoaded",
  "Interrupt",
  "MessageDisplay",
  "Notification",
  "PostCompact",
  "PostModelSwitch",
  "PreCompact",
  "PreModelSwitch",
  "PreSkillShellCommand",
  "SessionEnd",
  "StopFailure",
  "SubagentStart",
  "WorktreeCreate",
  "WorktreeRemove",
]);

/** Claude events that accept command and mcp_tool only (no http, prompt, or agent). */
const CLAUDE_COMMAND_MCP_EVENTS = new Set(["SessionStart"]);

/** hooks.md (2026-12-01): "Setup supports only command hooks." */
const CLAUDE_COMMAND_ONLY_EVENTS = new Set(["Setup"]);

export function claudeHandlerCompatible(event: string, type: HookHandlerType): boolean {
  if (!KNOWN_HOOK_EVENTS.has(event)) {
    return true;
  }
  if (CLAUDE_ALL_HANDLER_EVENTS.has(event)) {
    return true;
  }
  if (CLAUDE_NO_AGENT_EVENTS.has(event)) {
    return type !== "agent";
  }
  if (CLAUDE_COMMAND_ONLY_EVENTS.has(event)) {
    return type === "command";
  }
  if (CLAUDE_COMMAND_MCP_EVENTS.has(event)) {
    return type === "command" || type === "mcp_tool";
  }
  if (CLAUDE_COMMAND_HTTP_MCP_EVENTS.has(event)) {
    return type === "command" || type === "http" || type === "mcp_tool";
  }
  return true;
}

export function copilotCanonicalEvent(event: string): string {
  return COPILOT_TO_VSCODE_EVENT[event] ?? event;
}

export function isCopilotCliHooksDocument(raw: Record<string, unknown>): boolean {
  return raw.version === 1;
}
