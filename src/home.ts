import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

let scanned: string | undefined;

/** The home being scanned: `analyze({ home })`, else this user's home. */
export function userHome(): string {
  return scanned ?? homedir();
}

/**
 * An env var that relocates this user's own config (`CODEX_HOME`, `APPDATA`, ...).
 * Ignored while scanning another home: it belongs to the user running agentscan.
 */
export function userEnv(name: string): string | undefined {
  return scanned === undefined ? process.env[name] : undefined;
}

/**
 * Windows `%APPDATA%` (Roaming) for the scanned home. When `analyze({ home })`
 * runs on Linux/WSL against a Windows user directory, derives `<home>/AppData/Roaming`
 * when present so Claude Desktop, Zed, and Goose configs are still discovered.
 */
export function windowsAppData(): string | undefined {
  if (scanned === undefined) {
    if (process.platform !== "win32") {
      return undefined;
    }
    const appData = process.env.APPDATA?.trim();
    return appData !== undefined && appData.length > 0 ? appData : undefined;
  }
  if (process.platform === "darwin") {
    return undefined;
  }
  const roaming = join(scanned, "AppData", "Roaming");
  if (process.platform === "win32" || existsSync(roaming)) {
    return roaming;
  }
  return undefined;
}

/** Run `fn` with `home` as the scanned home. Synchronous, like the scan. */
export function withScannedHome<T>(home: string | undefined, fn: () => T): T {
  const previous = scanned;
  scanned = home === undefined ? undefined : resolve(home);
  try {
    return fn();
  } finally {
    scanned = previous;
  }
}
