/**
 * Kiro hook facts. See docs/spec/kiro-hooks.md.
 *
 * PascalCase triggers from the IDE 1.0 table. Do not validate these against
 * Claude's set: overlap (`PreToolUse`, `Stop`) is coincidental.
 */

/**
 * IDE 1.0 table (read 2026-09-07) plus `SessionEnd`, `PreCompact`, and
 * `PostCompact` quoted on https://kiro.dev/docs/hooks/types/ (read 2026-11-12).
 * The types table still lists Pre/Post Task Execution and does not quote a
 * replacement token, so `PreTaskExec` and `PostTaskExec` stay.
 */
export const KIRO_HOOK_EVENTS = new Set([
  "SessionStart",
  "SessionEnd",
  "Stop",
  "UserPromptSubmit",
  "PreCompact",
  "PostCompact",
  "PreTaskExec",
  "PostTaskExec",
  "PreToolUse",
  "PostToolUse",
  "PostFileCreate",
  "PostFileSave",
  "PostFileDelete",
  // https://kiro.dev/docs/hooks/types/ (read 2026-11-14): CLI V3 "accepts AgentSpawn and agentSpawn as compatibility spellings".
  "AgentSpawn",
  "agentSpawn",
  // Same page (read 2026-12-26), with "The camelCase alias permissionRequest is also accepted."
  "SubagentStop",
  "PermissionRequest",
  "permissionRequest",
]);

/** Quoted: action.type is `command` or `agent`. */
export const KIRO_HOOK_HANDLER_TYPES = new Set(["command", "agent"]);
