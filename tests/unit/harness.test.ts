import { describe, expect, test } from "bun:test";
import { runChecks } from "../../src/checks/index";
import { defaultConfig } from "../../src/config/schema";
import { extractFacts } from "../../src/discover/extract";
import { mkPinnedProject, scanContext, write } from "../helpers/tmp";

/** Scan a temp project built from `files` and return the harness.* findings. */
function harness(files: Record<string, string>) {
  const root = mkPinnedProject("agentscan-harness-");
  for (const [rel, body] of Object.entries(files)) {
    write(root, rel, body);
  }
  return runChecks(extractFacts(scanContext(root), defaultConfig), { thresholds: defaultConfig.thresholds }).filter(
    (f) => f.ruleId.startsWith("harness."),
  );
}

const ids = (files: Record<string, string>) => harness(files).map((f) => f.ruleId);

const agent = (front: string, body: string) => `---\nname: a\ndescription: d\n${front}---\n\n${body}\n`;

const settings = (matcher: string, command: string) =>
  JSON.stringify({
    hooks: { PostToolUse: [{ matcher, hooks: [{ type: "command", command }] }] },
  });

describe("harness.boosters", () => {
  test("more than five all-caps boosters is reported with count and lines", () => {
    const findings = harness({ "AGENTS.md": "You MUST do x.\nNEVER do y.\nALWAYS z.\nIMPORTANT: a.\nCRITICAL b.\nMANDATORY c.\n" });
    expect(findings.map((f) => f.ruleId)).toEqual(["harness.boosters"]);
    expect(findings[0]?.evidence).toContainEqual({ kind: "count", value: "boosters=6" });
    expect(findings[0]?.evidence).toContainEqual({ kind: "detail", value: "lines 1, 2, 3, 4, 5" });
  });

  test("a few boosters, lowercase words, and caps inside fences are silent", () => {
    expect(ids({ "CLAUDE.md": "You must do x. NEVER do y.\n```\nMUST MUST MUST MUST MUST MUST\n```\n" })).toEqual([]);
  });
});

describe("harness.reasoning-scaffold", () => {
  test("think step by step in an agent body is reported", () => {
    expect(ids({ ".claude/agents/a.md": agent("", "Think step by step before answering.") })).toEqual([
      "harness.reasoning-scaffold",
    ]);
  });

  test("required <thinking> tags in a SKILL.md are reported", () => {
    expect(ids({ ".claude/skills/s/SKILL.md": agent("", "Wrap your plan in <thinking> tags.") })).toEqual([
      "harness.reasoning-scaffold",
    ]);
  });

  test("ordinary prose about thinking is silent", () => {
    expect(ids({ "AGENTS.md": "Think about the caller before changing an API.\n" })).toEqual([]);
  });
});

describe("harness.verification-ritual", () => {
  test("double-check and verify after every are reported once per file", () => {
    expect(ids({ "AGENTS.md": "Double-check every edit.\nVerify after every change.\n" })).toEqual([
      "harness.verification-ritual",
    ]);
  });

  test("a single completion check is silent", () => {
    expect(ids({ "AGENTS.md": "Run bun test before handoff.\n" })).toEqual([]);
  });
});

describe("harness.per-edit-reviewer", () => {
  test("PostToolUse on Edit|Write launching claude -p is reported", () => {
    expect(ids({ ".claude/settings.json": settings("Edit|Write", "claude -p 'review the diff'") })).toEqual([
      "harness.per-edit-reviewer",
    ]);
  });

  test("a formatter on Edit, or a reviewer on Bash only, is silent", () => {
    expect(ids({ ".claude/settings.json": settings("Edit|Write", "bun x prettier --write .") })).toEqual([]);
    expect(ids({ ".claude/settings.json": settings("Bash", "codex review") })).toEqual([]);
  });
});

describe("harness.low-max-turns", () => {
  test("maxTurns below 20 is reported", () => {
    const findings = harness({ ".claude/agents/a.md": agent("maxTurns: 5\n", "Body.") });
    expect(findings.map((f) => f.ruleId)).toEqual(["harness.low-max-turns"]);
    expect(findings[0]?.evidence).toContainEqual({ kind: "count", value: "maxTurns=5" });
  });

  test("maxTurns of 20 or more is silent", () => {
    expect(ids({ ".claude/agents/a.md": agent("maxTurns: 50\n", "Body.") })).toEqual([]);
  });
});

describe("harness.dead-reference", () => {
  test("a backticked relative path that does not exist is reported", () => {
    const findings = harness({ "AGENTS.md": "See `docs/missing-guide.md` first.\n" });
    expect(findings.map((f) => f.ruleId)).toEqual(["harness.dead-reference"]);
    expect(findings[0]?.evidence).toContainEqual({ kind: "missing", value: "docs/missing-guide.md" });
  });

  test("existing paths, globs, URLs, home paths, placeholders and fenced paths are silent", () => {
    expect(
      ids({
        "docs/guide.md": "x\n",
        "AGENTS.md":
          "Read `docs/guide.md`, `src/**/*.ts`, `https://x.dev/a.md`, `~/notes/a.md`, `<dir>/a.md`, `@types/node`.\n```\n`gone/file.md`\n```\n",
      }),
    ).toEqual([]);
  });

  test("an agent body resolves paths from the repo root", () => {
    expect(ids({ "src/app.ts": "x\n", ".claude/agents/a.md": agent("", "Start at `src/app.ts`.") })).toEqual([]);
    expect(ids({ ".claude/agents/a.md": agent("", "Start at `src/gone.ts`.") })).toEqual(["harness.dead-reference"]);
  });
});
