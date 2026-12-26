import { existsSync } from "node:fs";
import { join } from "node:path";
import { FACTORY_DROID_NAME } from "../facts/factory";
import { providerHome } from "../facts/providers";
import type { AgentFact, HookFact, McpFact } from "../facts/types";
import { readFrontmatter } from "./frontmatter";
import { hooksFromObject, readHooksDocument, readHooksFile } from "./hooks";
import { isFile, isRecord, listDir, type ScanIO } from "./fs";
import { parseProfiledMcpFile } from "./mcp";

/**
 * Standalone hook file: event keys at the root, no `hooks` wrapper. The legacy
 * file's wrapping is not documented, so only there a `hooks` record is unwrapped.
 */
function standaloneHooks(filePath: string, projectRoot: string, io: ScanIO, unwrap: boolean): HookFact[] {
  const doc = readHooksDocument(filePath, io);
  if (doc === undefined) {
    return [];
  }
  return hooksFromObject(unwrap && isRecord(doc.hooks) ? doc.hooks : doc, filePath, "factory-hooks", { project: projectRoot }, io, {
    sourceProvider: "factory",
    schemaProfile: "factory",
  });
}

const FACTORY_SETTINGS_HOOKS = { source: "settings" as const, sourceProvider: "factory" as const, profile: "factory" as const };

/** `hooks.json`, or the legacy `hooks/hooks.json` while `hooks.json` is absent; its event map. */
function standaloneFile(factoryDir: string, io: ScanIO, legacy: boolean): { path: string; legacy: boolean; map: Record<string, unknown> } | undefined {
  const main = join(factoryDir, "hooks.json");
  const legacyFile = join(factoryDir, "hooks", "hooks.json");
  const path = existsSync(main) ? main : legacy && existsSync(legacyFile) ? legacyFile : undefined;
  if (path === undefined) {
    return undefined;
  }
  const doc = readHooksDocument(path, io) ?? {};
  const isLegacy = path === legacyFile;
  return { path, legacy: isLegacy, map: isLegacy && isRecord(doc.hooks) ? doc.hooks : doc };
}

/**
 * One settings directory, highest precedence first: `settings.local.json`
 * `hooks`, then `hooks.json` (the project's legacy `hooks/hooks.json` only
 * while `hooks.json` is absent), then `settings.json` `hooks`. An event that
 * `hooks.json` defines, even as `[]`, replaces that event in the same
 * directory's `settings.json`. See docs/spec/factory-hooks.md.
 */
function factoryHooks(factoryDir: string, projectRoot: string, io: ScanIO, legacy: boolean): HookFact[] {
  const bases = { project: projectRoot };
  const standalone = standaloneFile(factoryDir, io, legacy);
  const replaced = new Set(
    Object.entries(standalone?.map ?? {}).flatMap(([event, groups]) => (Array.isArray(groups) ? [event] : [])),
  );
  return [
    ...readHooksFile(join(factoryDir, "settings.local.json"), FACTORY_SETTINGS_HOOKS, bases, io),
    ...(standalone === undefined ? [] : standaloneHooks(standalone.path, projectRoot, io, standalone.legacy)),
    ...readHooksFile(join(factoryDir, "settings.json"), FACTORY_SETTINGS_HOOKS, bases, io).filter(
      (hook) => !replaced.has(hook.event),
    ),
  ];
}

/** `hooksDisabled` as one settings directory sets it: its files in the page's order, the first that sets it. */
function hooksDisabledIn(factoryDir: string, io: ScanIO, legacy: boolean): boolean | undefined {
  const maps = [
    readHooksDocument(join(factoryDir, "settings.local.json"), io)?.hooks,
    standaloneFile(factoryDir, io, legacy)?.map,
    readHooksDocument(join(factoryDir, "settings.json"), io)?.hooks,
  ];
  return maps
    .map((map) => (isRecord(map) ? map.hooksDisabled : undefined))
    .find((value): value is boolean => typeof value === "boolean");
}

/**
 * Mark the hooks `hooksDisabled: true` turns off: "the highest-precedence level
 * that sets hooksDisabled decides", folders nearest first, then project, then
 * user. `--settings` files and org settings are unread. See docs/spec/factory-hooks.md.
 */
export function applyFactoryHooksDisabled(hooks: HookFact[], dirs: string[], includeGlobal: boolean, io: ScanIO): void {
  const mine = hooks.filter((hook) => hook.schemaProfile === "factory");
  if (mine.length === 0) {
    return;
  }
  const levels = [
    ...dirs.map((dir) => hooksDisabledIn(join(dir, ".factory"), io, true)),
    ...(includeGlobal ? [hooksDisabledIn(providerHome("factory"), io, false)] : []),
  ];
  if (levels.find((value) => value !== undefined) === true) {
    for (const hook of mine) {
      hook.effective = false;
    }
  }
}

function factoryMcp(factoryDir: string, projectRoot: string, io: ScanIO): McpFact[] {
  return parseProfiledMcpFile(join(factoryDir, "mcp.json"), projectRoot, io, "factory-json", { optional: true });
}

/** Project `.factory/`. Called once per walk-up directory, which covers ancestor `mcp.json`. */
export function discoverFactoryProject(dir: string, io: ScanIO): { hooks: HookFact[]; mcp: McpFact[] } {
  const root = join(dir, ".factory");
  return { hooks: factoryHooks(root, dir, io, true), mcp: factoryMcp(root, dir, io) };
}

/** User `~/.factory/`. Only called under `--global`. */
export function discoverFactoryUser(projectRoot: string, io: ScanIO): { hooks: HookFact[]; mcp: McpFact[] } {
  const home = providerHome("factory");
  return { hooks: factoryHooks(home, projectRoot, io, false), mcp: factoryMcp(home, projectRoot, io) };
}

/**
 * Custom droids: `*.md` at the top level of `droids/`. `name` is required and
 * must match `^[a-z0-9-_]+$`; the body is the system prompt and cannot be
 * empty. See docs/spec/factory-agents.md.
 */
export function discoverFactoryDroidsDir(dir: string, io: ScanIO): AgentFact[] {
  const facts: AgentFact[] = [];
  for (const { name } of listDir(dir, io, { optional: true }) ?? []) {
    const filePath = join(dir, name);
    if (name.startsWith(".") || !name.endsWith(".md") || !isFile(filePath)) {
      continue;
    }
    const fm = readFrontmatter(filePath, io);
    const fact: AgentFact = {
      name: fm.name ?? name.slice(0, -".md".length),
      path: filePath,
      sourceProvider: "factory",
      namespace: dir,
      nameSource: fm.name === undefined ? "filename" : "frontmatter",
      hasFrontmatter: fm.hasFrontmatter,
    };
    if (fm.unreadable === true || fm.unparseable === true) {
      // Fields are unknown, not absent.
      fact.unreadable = true;
      facts.push(fact);
      continue;
    }
    const defects: NonNullable<AgentFact["factoryDroidDefects"]> = [];
    if (fm.name === undefined || !FACTORY_DROID_NAME.test(fm.name)) {
      defects.push("invalid-name");
    }
    if ((fm.body ?? "").trim().length === 0) {
      defects.push("empty-body");
    }
    if (defects.length > 0) {
      fact.factoryDroidDefects = defects;
    }
    facts.push(fact);
  }
  return facts;
}
