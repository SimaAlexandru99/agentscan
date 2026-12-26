import { describe, expect, test } from "bun:test";
import { mkdirSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { analyze } from "../../src/analyze";
import { withHome } from "../helpers/env";
import { ruleIds } from "../helpers/scan";
import { mkPinnedProject, mkPinnedRoot, write } from "../helpers/tmp";

/** Edge cases of the 2026-12-26 hook changes: shell words, Cursor user hooks, plugin repositories. */

const json = JSON.stringify;
const SH = "#!/bin/sh\n";

describe("shell words in a hook command", () => {
  const rule = "claude.hook.missing-script";
  const ids = (command: string, scripts: string[] = []): string[] => {
    const root = mkPinnedProject("agentscan-hook-words-");
    write(root, ".claude/settings.json", json({ hooks: { Stop: [{ hooks: [{ type: "command", command }] }] } }));
    for (const rel of scripts) {
      write(root, rel, SH);
    }
    return ruleIds(root);
  };

  test("a path with a second variable or a glob is unknown, not missing", () => {
    for (const command of [
      '"$CLAUDE_PROJECT_DIR"/hooks/$NAME.sh',
      '"$CLAUDE_PROJECT_DIR"/"$NAME"/x.sh',
      "$CLAUDE_PROJECT_DIR/${NAME}/x.sh",
      'bash "$CLAUDE_PROJECT_DIR"/hooks/*.sh',
    ]) {
      expect(ids(command)).not.toContain(rule);
    }
  });

  test("a redirection is not part of the path", () => {
    for (const command of ['"$CLAUDE_PROJECT_DIR"/x.sh>out.log', '"./x.sh">out.log', "./x.sh 2>/dev/null"]) {
      expect(ids(command, ["x.sh"])).not.toContain(rule);
      expect(ids(command)).toContain(rule);
    }
  });

  test("the text after the variable is appended as written", () => {
    expect(ids('"${CLAUDE_PROJECT_DIR}"-gone/x.sh', ["-gone/x.sh"])).toContain(rule);
    expect(ids('"${CLAUDE_PROJECT_DIR}"/../gone/x.sh')).toContain(rule);
  });

  test("leading assignments and escaped spaces follow the shell", () => {
    for (const command of ["LOG=/a/b ./x.sh", 'LOG="/a/b c" A=1 bash ./x.sh']) {
      expect(ids(command, ["x.sh"])).not.toContain(rule);
      expect(ids(command)).toContain(rule);
    }
    expect(ids("./my\\ hooks/x.sh", ["my hooks/x.sh"])).not.toContain(rule);
    expect(ids("./my\\ hooks/x.sh")).toContain(rule);
  });
});

describe("Cursor user hooks", () => {
  const rule = "cursor.hook.missing-script";
  const hooksFile = (command: string) => json({ version: 1, hooks: { stop: [{ command }] } });

  test("$CLAUDE_PROJECT_DIR is still the workspace, only bare paths run from ~/.cursor", () => {
    const home = mkPinnedRoot("agentscan-hook-home-");
    write(home, ".cursor/hooks.json", hooksFile('"$CLAUDE_PROJECT_DIR"/x.sh'));
    withHome(home, () => {
      const root = mkPinnedProject("agentscan-hook-cursor-");
      expect(ruleIds(root, true)).toContain(rule);
      write(root, "x.sh", SH);
      expect(ruleIds(root, true)).not.toContain(rule);

      write(home, "x.sh", SH);
      expect(ruleIds(home, true)).not.toContain(rule);
    });
  });

  test("a home reached through a symlink is still the home", () => {
    const real = mkPinnedProject("agentscan-hook-home-");
    const link = join(mkPinnedRoot("agentscan-hook-link-"), "me");
    symlinkSync(real, link);
    write(real, ".cursor/hooks.json", hooksFile("./hooks/ok.sh"));
    write(real, ".cursor/hooks/ok.sh", SH);
    withHome(link, () => {
      expect(ruleIds(real, true)).not.toContain(rule);
      expect(ruleIds(real)).not.toContain(rule);
    });
  });
});

describe("disableAllHooks in a repository that is a plugin", () => {
  const skill =
    "---\nname: a\ndescription: Does a thing\nhooks:\n  PreToolUse:\n    - hooks:\n        - type: command\n          command: ./gone.sh\n---\nBody\n";
  const plugins: Record<string, Record<string, string>> = {
    "hooks/hooks.json": { "hooks/hooks.json": json({ hooks: {} }) },
    "a manifest": { ".claude-plugin/plugin.json": json({ name: "p" }) },
  };
  for (const [kind, files] of Object.entries(plugins)) {
    test(`${kind}: the plugin's root skills are still checked`, () => {
      const root = mkPinnedProject("agentscan-hook-plugin-");
      write(root, ".claude/settings.json", json({ disableAllHooks: true }));
      for (const [rel, body] of Object.entries(files)) {
        write(root, rel, body);
      }
      write(root, "skills/a/SKILL.md", skill);
      expect(ruleIds(root)).toContain("claude.hook.missing-script");
    });
  }
});

test("--global-only has no project, so a path under the project variable is unknown", () => {
  const home = mkPinnedRoot("agentscan-hook-home-");
  const settings = (command: string) => json({ hooks: { Stop: [{ hooks: [{ type: "command", command }] }] } });
  const ids = () => withHome(home, () => analyze({ globalOnly: true }).findings.map((f) => f.ruleId));
  for (const command of ['"$CLAUDE_PROJECT_DIR"/x.sh', 'bash "${CLAUDE_PROJECT_DIR}/x.sh"']) {
    write(home, ".claude/settings.json", settings(command));
    expect(ids()).not.toContain("claude.hook.missing-script");
  }
  write(home, ".claude/settings.json", settings("~/gone.sh"));
  expect(ids()).toContain("claude.hook.missing-script");
});

test("Factory and Qwen switches leave a sibling tool's hooks alone", () => {
  const root = mkPinnedProject("agentscan-hook-switch-");
  mkdirSync(join(root, ".factory"));
  const gone = [{ hooks: [{ type: "command", name: "n", command: "./gone.sh" }] }];
  write(root, ".factory/hooks.json", json({ hooksDisabled: true, Stop: gone }));
  write(root, ".qwen/settings.json", json({ hooks: { disabled: ["n"], Stop: gone } }));
  write(root, ".claude/settings.json", json({ hooks: { Stop: gone } }));
  expect(ruleIds(root).filter((id) => id.endsWith("missing-script"))).toEqual(["claude.hook.missing-script"]);
});
