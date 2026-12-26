import { userHome } from "../home";
import { existsSync } from "node:fs";
import { basename, isAbsolute, join, posix, win32 } from "node:path";
import { COMMANDCODE_PROJECT_DIR } from "../facts/commandcode";
import { GEMINI_PROJECT_DIR } from "../facts/gemini";
import { QWEN_PROJECT_DIR } from "../facts/qwen";
import { isFile, isRecord } from "./fs";

import type { OsPlatform } from "../facts/types";
export type { OsPlatform };

export type LaunchCommand = {
  executable: string;
  args: string[];
  platform?: OsPlatform;
  cwd?: string;
  /** `args` was an array, even `[]`: exec form, so `executable` is one path, never shell-split. */
  exec?: true;
};

export type CwdResolution =
  | { status: "absent" }
  | { status: "unresolved" }
  | { status: "foreign" }
  | { status: "ok"; abs: string };

/**
 * Placeholders the host expands at runtime. We cannot resolve these offline
 * without inventing a workspace, so path checks stay silent.
 */
const UNRESOLVED_CWD =
  /\$\{[^}]+\}|\$[A-Za-z_][A-Za-z0-9_]*|%[A-Za-z0-9_]+%/;

const INTERPRETERS = new Set([
  "bash",
  "sh",
  "zsh",
  "fish",
  "python",
  "python3",
  "python.exe",
  "node",
  "node.exe",
  "nodejs",
  "bun",
  "bun.exe",
  "deno",
  "deno.exe",
  "ruby",
  "perl",
  "php",
  "cmd",
  "cmd.exe",
  "powershell",
  "powershell.exe",
  "pwsh",
]);

const INLINE_CODE_FLAGS = /^-(?:e|p|c)$/;
/** Anything that makes a command a shell program rather than one argv. */
export const SHELL_METACHARS = /[|;&`]|\$\(/;
const CLAUDE_PROJECT_DIR = /^\$(?:CLAUDE_PROJECT_DIR\b|\{CLAUDE_PROJECT_DIR\})/;
const PROJECT_DIRS = [CLAUDE_PROJECT_DIR, COMMANDCODE_PROJECT_DIR, GEMINI_PROJECT_DIR, QWEN_PROJECT_DIR];
/** cmd.exe `%NAME%`: a runtime value, never a relative path segment. */
const CMD_VARIABLE = /^%[A-Za-z_][A-Za-z0-9_]*%/;
const PLUGIN_ROOT = /^\$(?:CLAUDE_PLUGIN_ROOT\b|\{CLAUDE_PLUGIN_ROOT\})/;
const SCRIPT_EXT = /\.(?:js|mjs|cjs|ts|tsx|jsx|py|sh|bash|zsh|rb|pl|php|ps1|cmd|bat)$/i;
const OS_KEYS = ["windows", "linux", "osx"] as const;

/** A second variable or a glob: which file it names is only known when the command runs. */
const RUNTIME_PATH = /\$[A-Za-z_{]|[*?]/;
const ASSIGNMENT = /^[A-Za-z_][A-Za-z0-9_]*=/;

/**
 * Shell words: `"$VAR/dir"/rest` is one word, whichever part of it is quoted.
 * An unquoted `<` or `>` ends a word, and leading `NAME=value` words are dropped.
 */
function tokenize(command: string): string[] | undefined {
  const trimmed = command.trim();
  if (trimmed.length === 0 || SHELL_METACHARS.test(trimmed)) {
    return undefined;
  }
  const tokens = trimmed.match(/(?:"[^"]*"|'[^']*'|\\ |[^\s<>])+|[<>]+/g) ?? [];
  const start = tokens.findIndex((token) => !ASSIGNMENT.test(token));
  if (start === -1) {
    return undefined;
  }
  return tokens.slice(start).map((token) => token.replace(/"([^"]*)"|'([^']*)'|\\( )/g, "$1$2$3"));
}

function interpreterName(executable: string): string {
  return basename(executable).replace(/\.exe$/i, "").toLowerCase();
}

/** `/x`, `./x`, `../x`, `~/x`, `.x` or `a/b`: a path operand, not a PATH lookup. `.` and `..` are not. */
export function looksLikePath(candidate: string): boolean {
  return candidate !== "." && candidate !== ".." && (candidate.startsWith(".") || candidate.includes("/"));
}

function isPathLike(candidate: string, interpreted: boolean): boolean {
  if (isWindowsAbsOrUnc(candidate)) {
    return false;
  }
  return looksLikePath(candidate) || (interpreted && SCRIPT_EXT.test(candidate));
}

export function expandHome(path: string): string {
  return path.startsWith("~/") ? join(userHome(), path.slice(2)) : path;
}

export function isProjectDirPlaceholder(value: string): boolean {
  return PROJECT_DIRS.some((re) => re.test(value));
}

function afterPlaceholder(re: RegExp, value: string): string | undefined {
  const match = re.exec(value);
  return match === null ? undefined : value.slice(match[0].length);
}

/**
 * Where a script path resolves from. `plugin` is set only for hooks declared by
 * a plugin; `own` is the declaring file's directory. See docs/spec/hook-sources.md.
 */
export type ScriptBases = {
  project: string;
  plugin?: string;
  own?: string;
  /** Documented working directory of the hook, when it is not `project`: bare paths resolve only there. */
  runDir?: string;
};

/** Under `--global-only` the project does not exist, so its variable has no value to check. */
function hasNoProject(script: string, bases: ScriptBases): boolean {
  return isProjectDirPlaceholder(script) && !existsSync(bases.project);
}

function scriptLocations(script: string, bases: ScriptBases, cwdAbs?: string): string[] {
  if (script.startsWith("~/")) {
    return [expandHome(script)];
  }
  for (const re of PROJECT_DIRS) {
    const rel = afterPlaceholder(re, script);
    if (rel !== undefined) {
      return [join(bases.project + rel)];
    }
  }
  if (bases.plugin !== undefined) {
    const rel = afterPlaceholder(PLUGIN_ROOT, script);
    if (rel !== undefined) {
      return [join(bases.plugin + rel)];
    }
  }
  if (isAbsolute(script)) {
    return [script];
  }
  if (cwdAbs !== undefined) {
    return [join(cwdAbs, script)];
  }
  // A bare relative path has no documented base — the placeholders above exist
  // precisely because the working directory is not guaranteed. Try the
  // declaring file's own directory and the project root, and call it missing
  // only when it is at neither. Same two-base rule as skill.broken-reference;
  // see docs/spec/hook-sources.md for why this one is a judgement, not a quote.
  return [...(bases.own === undefined ? [] : [join(bases.own, script)]), join(bases.project, script)];
}

export type ScriptCheck = { scriptPath: string; exists: boolean };

/** `fact` with the script operand and whether it exists, when there is one to check. */
export function withScriptCheck<T extends object>(
  fact: T,
  script: ScriptCheck | undefined,
): T | (T & { scriptPath: string; scriptExists: boolean }) {
  return script === undefined ? fact : { ...fact, scriptPath: script.scriptPath, scriptExists: script.exists };
}

/**
 * The one script resolver: the launch's script operand and whether it exists.
 * Undefined when there is no certain operand or the path, cwd, or OS override
 * cannot be checked on this host.
 */
export function checkLaunchScript(
  launch: LaunchCommand,
  bases: ScriptBases,
  hostPlatform: NodeJS.Platform = process.platform,
): ScriptCheck | undefined {
  const cwd = resolveLaunchCwd(launch.cwd, bases.project, hostPlatform);
  const script = scriptCandidateFromLaunch(launch, bases);
  if (script === undefined || hasNoProject(script, bases) || skipLaunchExistenceCheck(launch, cwd, script, hostPlatform)) {
    return undefined;
  }
  const cwdAbs = cwd.status === "ok" ? cwd.abs : undefined;
  return { scriptPath: script, exists: scriptLocations(script, bases, cwdAbs).some(isFile) };
}

export function checkCommandScript(
  command: string,
  bases: ScriptBases,
  hostPlatform: NodeJS.Platform = process.platform,
): ScriptCheck | undefined {
  const script = hookScriptPath(command, bases);
  if (script === undefined || hasNoProject(script, bases) || pathSkipsExistenceCheck(script, hostPlatform)) {
    return undefined;
  }
  return { scriptPath: script, exists: scriptLocations(script, bases, bases.runDir).some(isFile) };
}

function expandPlaceholder(
  candidate: string,
  bases: { plugin?: string },
): string | undefined {
  if (CMD_VARIABLE.test(candidate) || RUNTIME_PATH.test(candidate.slice(1))) {
    return undefined;
  }
  if (!candidate.startsWith("$")) {
    return candidate;
  }
  if (isProjectDirPlaceholder(candidate)) {
    return candidate;
  }
  return bases.plugin !== undefined && PLUGIN_ROOT.test(candidate)
    ? candidate
    : undefined;
}

/**
 * First filesystem operand of a launch argv. Undefined when the answer is not
 * certain — PATH binaries, `node -e`, and shell compounds are skipped.
 */
function scriptCandidateFromArgv(
  argv: string[],
  bases: { plugin?: string } = {},
): string | undefined {
  if (argv.length === 0) {
    return undefined;
  }
  if (argv.some((part) => SHELL_METACHARS.test(part))) {
    return undefined;
  }

  let i = 0;
  const first = argv[0]!;
  const prog = interpreterName(first);
  const interpreted = INTERPRETERS.has(prog);
  if (interpreted) {
    i = 1;
    while (i < argv.length) {
      const flag = argv[i]!;
      if (prog === "cmd" && flag.startsWith("/")) {
        if (/^\/[ck]$/i.test(flag)) {
          return undefined;
        }
        i += 1;
        continue;
      }
      if (!flag.startsWith("-")) {
        break;
      }
      if (INLINE_CODE_FLAGS.test(flag)) {
        return undefined;
      }
      i += 1;
    }
  }

  const candidate = argv[i];
  if (candidate === undefined || !isPathLike(candidate, interpreted)) {
    return undefined;
  }
  return expandPlaceholder(candidate, bases);
}

export function scriptCandidateFromLaunch(
  launch: LaunchCommand,
  bases: { plugin?: string } = {},
): string | undefined {
  // A quoted single operand (`"${CLAUDE_PLUGIN_ROOT}/x"`) is unquoted by the shell too.
  if (launch.args.length === 0 && launch.exec !== true && /[\s"']/.test(launch.executable)) {
    const tokens = tokenize(launch.executable);
    return tokens === undefined ? undefined : scriptCandidateFromArgv(tokens, bases);
  }
  return scriptCandidateFromArgv([launch.executable, ...launch.args], bases);
}

/**
 * Pull the script path out of a hook command string. Shell programs are
 * skipped outright.
 */
export function hookScriptPath(
  command: string,
  bases: { plugin?: string } = {},
): string | undefined {
  const tokens = tokenize(command);
  return tokens === undefined ? undefined : scriptCandidateFromArgv(tokens, bases);
}

function stringArgs(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((part): part is string => typeof part === "string");
}

function optionalCwd(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function cwdIsUnresolved(cwd: string): boolean {
  return UNRESOLVED_CWD.test(cwd);
}

function nodePlatformOf(os: OsPlatform): NodeJS.Platform {
  switch (os) {
    case "windows":
      return "win32";
    case "linux":
      return "linux";
    case "osx":
      return "darwin";
    default: {
      const _exhaustive: never = os;
      return _exhaustive;
    }
  }
}

/**
 * Platform-neutral launches are checked on every host. An OS override is
 * checked only when it names this process's platform.
 */
function launchMatchesHost(
  launch: Pick<LaunchCommand, "platform">,
  hostPlatform: NodeJS.Platform = process.platform,
): boolean {
  return launch.platform === undefined || nodePlatformOf(launch.platform) === hostPlatform;
}

function pathApiForHost(hostPlatform: NodeJS.Platform): typeof posix | typeof win32 {
  return hostPlatform === "win32" ? win32 : posix;
}

/**
 * Windows drive-relative (`C:foo`). `path.win32.isAbsolute` is false; joining
 * this onto a POSIX project root would invent a folder named `C:foo`.
 */
export function isWindowsDriveRelative(value: string): boolean {
  return /^[A-Za-z]:/.test(value) && !win32.isAbsolute(value);
}

/**
 * Windows drive (`C:\`, `D:/`) and UNC (`\\server\share`, `//server/share`).
 * `/home/me` is `win32.isAbsolute` too — it is not a Windows path.
 */
export function isWindowsAbsOrUnc(value: string): boolean {
  if (!win32.isAbsolute(value)) {
    return false;
  }
  if (value.length >= 2 && value.charAt(1) === ":") {
    return true;
  }
  return value.startsWith("\\\\") || value.startsWith("//");
}

function isPosixAbsolutePath(value: string): boolean {
  return posix.isAbsolute(value) && !value.startsWith("//");
}

export function pathSkipsExistenceCheck(
  value: string,
  hostPlatform: NodeJS.Platform = process.platform,
): boolean {
  if (isWindowsDriveRelative(value)) {
    return true;
  }
  if (isWindowsAbsOrUnc(value)) {
    return hostPlatform !== "win32";
  }
  if (isPosixAbsolutePath(value)) {
    return hostPlatform === "win32";
  }
  return false;
}

export function cwdSkipsExistenceCheck(resolution: CwdResolution): boolean {
  switch (resolution.status) {
    case "absent":
    case "ok":
      return false;
    case "unresolved":
    case "foreign":
      return true;
    default: {
      const _exhaustive: never = resolution;
      return _exhaustive;
    }
  }
}

/**
 * Skip existence checks when the launch belongs to another OS, the cwd cannot
 * be resolved on this host, or the script path itself is foreign. Callers
 * still inventory the launch fact.
 */
export function skipLaunchExistenceCheck(
  launch: LaunchCommand,
  cwd: CwdResolution,
  script: string | undefined,
  hostPlatform: NodeJS.Platform = process.platform,
): boolean {
  if (!launchMatchesHost(launch, hostPlatform)) {
    return true;
  }
  if (cwdSkipsExistenceCheck(cwd)) {
    return true;
  }
  return script !== undefined && pathSkipsExistenceCheck(script, hostPlatform);
}

/**
 * Resolve a declared cwd against the project root. Unresolved interpolations,
 * drive-relative `C:foo`, and paths that belong to another OS are not guessed.
 */
export function resolveLaunchCwd(
  cwd: string | undefined,
  projectRoot: string,
  hostPlatform: NodeJS.Platform = process.platform,
): CwdResolution {
  if (cwd === undefined) {
    return { status: "absent" };
  }
  if (cwdIsUnresolved(cwd) || isWindowsDriveRelative(cwd)) {
    return { status: "unresolved" };
  }
  if (isWindowsAbsOrUnc(cwd)) {
    return hostPlatform === "win32" ? { status: "ok", abs: cwd } : { status: "foreign" };
  }
  if (isPosixAbsolutePath(cwd) && hostPlatform === "win32") {
    return { status: "foreign" };
  }
  const expanded = expandHome(cwd);
  const pathApi = pathApiForHost(hostPlatform);
  const abs = pathApi.isAbsolute(expanded) ? expanded : pathApi.join(projectRoot, expanded);
  return { status: "ok", abs };
}

function withCwd(launch: LaunchCommand, cwd: string | undefined): LaunchCommand {
  return cwd === undefined ? launch : { ...launch, cwd };
}

export function launchFromCommandArgs(
  command: unknown,
  args?: unknown,
  platform?: OsPlatform,
  cwd?: string,
): LaunchCommand | undefined {
  const extra = stringArgs(args);
  if (typeof command === "string" && command.length > 0) {
    return withCwd(
      {
        executable: command,
        args: extra,
        ...(Array.isArray(args) ? { exec: true as const } : {}),
        ...(platform === undefined ? {} : { platform }),
      },
      cwd,
    );
  }
  if (
    Array.isArray(command) &&
    command.length > 0 &&
    typeof command[0] === "string" &&
    command[0].length > 0
  ) {
    const parts = command.filter((part): part is string => typeof part === "string");
    return withCwd(
      {
        executable: parts[0]!,
        args: [...parts.slice(1), ...extra],
        ...(platform === undefined ? {} : { platform }),
      },
      cwd,
    );
  }
  return undefined;
}

function launchFromOverride(
  value: unknown,
  platform: OsPlatform,
  base: LaunchCommand | undefined,
): LaunchCommand | undefined {
  if (typeof value === "string" && value.length > 0) {
    return launchFromCommandArgs(value, undefined, platform, base?.cwd);
  }
  if (isRecord(value)) {
    const record = value as Record<string, unknown>;
    const cwd = optionalCwd(record.cwd) ?? base?.cwd;
    if (record.command !== undefined || record.args !== undefined) {
      const own = launchFromCommandArgs(record.command, record.args, platform, cwd);
      if (own !== undefined) {
        return own;
      }
    }
    if (base !== undefined) {
      return withCwd({ ...base, platform }, cwd);
    }
    return launchFromCommandArgs(record.command, record.args, platform, cwd);
  }
  return undefined;
}

export function launchesFromEntry(entry: Record<string, unknown>): LaunchCommand[] {
  const out: LaunchCommand[] = [];
  const baseCwd = optionalCwd(entry.cwd);
  const base = launchFromCommandArgs(entry.command, entry.args, undefined, baseCwd);
  if (base !== undefined) {
    out.push(base);
  }
  for (const os of OS_KEYS) {
    if (entry[os] === undefined) {
      continue;
    }
    const override = launchFromOverride(entry[os], os, base);
    if (override !== undefined) {
      out.push(override);
    }
  }
  return out;
}

export function formatLaunch(launch: LaunchCommand): string {
  return [launch.executable, ...launch.args].join(" ").trim();
}
