import { realpathSync } from "node:fs";
import { join } from "node:path";
import { CURSOR_HOOK_HANDLER_TYPES } from "../facts/cursor";
import { providerHome } from "../facts/providers";
import { userHome } from "../home";
import type { HookFact, McpFact } from "../facts/types";
import { commandHook, readFlatHooks } from "./hooks";
import { isRecord, type ScanIO } from "./fs";
import { parseMcpFile } from "./mcp";

/**
 * Workspace `.cursor/hooks.json`, or `~/.cursor/hooks.json` under `--global`.
 * `runDir` is where its relative scripts run from; `$CLAUDE_PROJECT_DIR`, "Alias
 * for project dir", is `projectRoot` in both files.
 *
 * Flat arrays of `{ command, type?, matcher?, timeout?, loop_limit?,
 * failClosed? }`, so this never routes through `hooksFromObject`, whose group
 * handling is built for Claude's nested shape. `type` is optional here and
 * defaults to `"command"` — emitting Claude's "required type" rule against this
 * file would flag every documented example.
 *
 * `timeout` is seconds and `loop_limit` / `failClosed` change behaviour, never
 * whether a hook runs; no check reads them, so they are not recorded.
 *
 * See docs/spec/cursor-hooks.md.
 */
export function discoverCursorHooksFile(
  filePath: string,
  projectRoot: string,
  io: ScanIO,
  runDir = projectRoot,
): HookFact[] {
  return readFlatHooks(filePath, "cursor", io, (item, base) => {
    if (!isRecord(item)) {
      return base({ defect: "command-without-command" });
    }
    if (item.type !== undefined) {
      const declared = typeof item.type === "string" ? item.type : undefined;
      if (declared === undefined || !CURSOR_HOOK_HANDLER_TYPES.has(declared)) {
        return base({
          defect: "unknown-handler-type",
          unknownHandlerType: declared ?? JSON.stringify(item.type),
        });
      }
    }
    // The options table marks `command` required, but the page's own
    // `type: "prompt"` example carries only `prompt`; the example wins.
    if (item.type === "prompt" && typeof item.prompt === "string" && item.prompt.length > 0) {
      return base({ handlerType: "prompt" });
    }
    const command = typeof item.command === "string" ? item.command : undefined;
    // Quoted: project hooks "Run from the project root", user hooks "Run from ~/.cursor/".
    return commandHook(base(), command, projectRoot, runDir);
  });
}

/**
 * Project hooks run from the project root. When `dir` is the home directory,
 * its file is the user file, whose hooks run from `~/.cursor/`.
 */
export function discoverCursorProjectHooks(dir: string, root: string, io: ScanIO): HookFact[] {
  const cursorDir = join(dir, ".cursor");
  const file = join(cursorDir, "hooks.json");
  return isHomeDir(dir) ? discoverCursorHooksFile(file, root, io, cursorDir) : discoverCursorHooksFile(file, dir, io);
}

/** Compared by real path: the working directory is one, `$HOME` may be a symlink. */
function isHomeDir(dir: string): boolean {
  try {
    return realpathSync(dir) === realpathSync(userHome());
  } catch {
    return false;
  }
}

/**
 * User MCP at `~/.cursor/mcp.json`. Only called under `--global`.
 * `version` is ignored: the page does not require it.
 * See docs/spec/cursor-mcp.md.
 */
export function discoverCursorUserMcp(projectRoot: string, io: ScanIO): McpFact[] {
  return parseMcpFile(join(providerHome("cursor"), "mcp.json"), projectRoot, io, { optional: true });
}
