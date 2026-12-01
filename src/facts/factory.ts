/** Factory Droid facts. See docs/spec/factory-hooks.md and docs/spec/factory-agents.md. */

/** The hooks page `Event` column (read 2026-12-01, unchanged). */
export const FACTORY_HOOK_EVENTS = new Set([
  "PreToolUse",
  "PostToolUse",
  "UserPromptSubmit",
  "Notification",
  "Stop",
  "SubagentStop",
  "PreCompact",
  "SessionStart",
  "SessionEnd",
]);

/**
 * Setting keys that sit beside the events in a hooks map, not events:
 * "Set it at the top level of a hooks.json file, or inside the hooks key of
 * settings.json" (hooksDisabled, read 2026-12-01). `showHookOutput` is named
 * with it as a hook-file setting.
 */
export const FACTORY_HOOK_SETTING_KEYS = new Set(["hooksDisabled", "showHookOutput"]);

/** Quoted droid `name` rule: "Lowercase letters, digits, `-`, `_` (`^[a-z0-9-_]+$`)". */
export const FACTORY_DROID_NAME = /^[a-z0-9-_]+$/;
