import { describe, expect, test } from "bun:test";
import { tmpProject, write } from "../helpers/tmp";
import { analyze } from "../../src/analyze";
import { hooksFromObject } from "../../src/discover/hooks";
import {
  skipLaunchExistenceCheck,
  resolveLaunchCwd,
  scriptCandidateFromLaunch,
} from "../../src/discover/launch";
import { newScanIO } from "../../src/discover/fs";
import { ruleIds } from "../helpers/scan";

function hostOsKey(): "windows" | "linux" | "osx" {
  if (process.platform === "win32") {
    return "windows";
  }
  if (process.platform === "darwin") {
    return "osx";
  }
  return "linux";
}

describe("OS-specific launch existence checks", () => {
  test.skipIf(process.platform === "win32")(
    "official VS Code Windows hook example does not emit missing-script on POSIX",
    () => {
      const root = tmpProject("agentscan-vscode-official-win-");
      write(root, "scripts/format.sh", "#!/bin/sh\n");
      write(
        root,
        ".github/hooks/format.json",
        JSON.stringify({
          hooks: {
            PostToolUse: [
              {
                type: "command",
                command: "./scripts/format.sh",
                windows: "powershell -File scripts\\format.ps1",
              },
            ],
          },
        }),
      );
      const analysis = analyze({ dir: root });
      const windows = analysis.facts.hooks.find((hook) => hook.platform === "windows");
      expect(windows?.command).toBe("powershell -File scripts\\format.ps1");
      expect(windows?.scriptExists).toBeUndefined();
      expect(ruleIds(root)).not.toContain("vscode.hook.missing-script");
    },
  );

  test.skipIf(process.platform === "win32")(
    "scripts\\format.ps1 is not checked as a POSIX filename",
    () => {
      const root = tmpProject("agentscan-win-rel-ps1-");
      write(root, "scripts/format.ps1", "Write-Output ok\n");
      write(
        root,
        ".github/hooks/format.json",
        JSON.stringify({
          hooks: {
            PostToolUse: [
              {
                type: "command",
                command: "true",
                windows: "powershell -File scripts\\format.ps1",
              },
            ],
          },
        }),
      );
      const analysis = analyze({ dir: root });
      const windows = analysis.facts.hooks.find((hook) => hook.platform === "windows");
      expect(scriptCandidateFromLaunch({
        executable: "powershell -File scripts\\format.ps1",
        args: [],
        platform: "windows",
      })).toBe("scripts\\format.ps1");
      expect(windows?.scriptExists).toBeUndefined();
      expect(ruleIds(root)).not.toContain("vscode.hook.missing-script");
    },
  );

  test.skipIf(process.platform === "win32")(
    ".\\scripts\\format.ps1 Windows hook is inventoried and not existence-checked",
    () => {
      const root = tmpProject("agentscan-win-dot-ps1-");
      write(
        root,
        ".github/hooks/format.json",
        JSON.stringify({
          hooks: {
            PostToolUse: [
              {
                type: "command",
                command: "true",
                windows: "powershell -File .\\scripts\\format.ps1",
              },
            ],
          },
        }),
      );
      const analysis = analyze({ dir: root });
      const windows = analysis.facts.hooks.find((hook) => hook.platform === "windows");
      expect(windows?.command).toContain(".\\scripts\\format.ps1");
      expect(windows?.scriptExists).toBeUndefined();
      expect(ruleIds(root)).not.toContain("vscode.hook.missing-script");
    },
  );

  test.skipIf(process.platform === "win32")(
    "Windows UNC script path is inventoried and not existence-checked",
    () => {
      const root = tmpProject("agentscan-win-unc-script-");
      write(
        root,
        ".github/hooks/format.json",
        JSON.stringify({
          hooks: {
            PostToolUse: [
              {
                type: "command",
                command: "true",
                windows: "powershell -File \\\\server\\share\\format.ps1",
              },
            ],
          },
        }),
      );
      const analysis = analyze({ dir: root });
      const windows = analysis.facts.hooks.find((hook) => hook.platform === "windows");
      expect(windows?.command).toContain("\\\\server\\share\\format.ps1");
      expect(windows?.scriptExists).toBeUndefined();
      expect(ruleIds(root)).not.toContain("vscode.hook.missing-script");
    },
  );

  test("Linux absolute script and cwd are skipped when the host is Windows", () => {
    const io = newScanIO();
    const facts = hooksFromObject(
      {
        PostToolUse: [
          {
            type: "command",
            command: "./scripts/format.sh",
            linux: {
              command: "/home/me/bin/format.sh",
              cwd: "/home/me/app",
            },
          },
        ],
      },
      "/tmp/hooks.json",
      "vscode-hooks",
      { project: "/tmp/proj" },
      io,
      { sourceProvider: "vscode", schemaProfile: "vscode-native" },
      "win32",
    );
    const linux = facts.find((hook) => hook.platform === "linux");
    expect(linux?.command).toBe("/home/me/bin/format.sh");
    expect(linux?.cwd).toBe("/home/me/app");
    expect(linux?.scriptExists).toBeUndefined();
    expect(resolveLaunchCwd("/home/me/app", "C:\\repo", "win32")).toEqual({
      status: "foreign",
    });
    expect(
      skipLaunchExistenceCheck(
        { executable: "/home/me/bin/format.sh", args: [], platform: "linux" },
        resolveLaunchCwd("/home/me/app", "C:\\repo", "win32"),
        "/home/me/bin/format.sh",
        "win32",
      ),
    ).toBe(true);
  });

  test("host-matching hook override still reports a genuinely missing script", () => {
    const root = tmpProject("agentscan-host-missing-hook-");
    const os = hostOsKey();
    write(
      root,
      ".github/hooks/format.json",
      JSON.stringify({
        hooks: {
          PostToolUse: [
            {
              type: "command",
              command: "true",
              [os]: {
                command: "node",
                args: ["./scripts/missing-host.js"],
              },
            },
          ],
        },
      }),
    );
    const analysis = analyze({ dir: root });
    const host = analysis.facts.hooks.find((hook) => hook.platform === os);
    expect(host?.scriptExists).toBe(false);
    expect(ruleIds(root)).toContain("vscode.hook.missing-script");
  });

  test.skipIf(process.platform === "win32")(
    "MCP Windows script variants are inventoried and not existence-checked on POSIX",
    () => {
      const root = tmpProject("agentscan-mcp-win-script-");
      write(
        root,
        ".vscode/mcp.json",
        JSON.stringify({
          servers: {
            docs: {
              command: ["node", "./servers/ok.js"],
              windows: {
                command: ["node", ".\\scripts\\format.ps1"],
              },
            },
            unc: {
              command: ["node", "./servers/ok.js"],
              windows: {
                command: ["node", "\\\\server\\share\\mcp.js"],
              },
            },
          },
        }),
      );
      write(root, "servers/ok.js", "export {}\n");
      const analysis = analyze({ dir: root });
      const windows = analysis.facts.mcp.filter((server) => server.platform === "windows");
      expect(windows).toHaveLength(2);
      expect(windows.every((server) => server.commandExists === undefined)).toBe(true);
      expect(ruleIds(root)).not.toContain("mcp.command-missing");
    },
  );

  test("host-matching MCP override still reports a genuinely missing command", () => {
    const root = tmpProject("agentscan-host-missing-mcp-");
    const os = hostOsKey();
    write(
      root,
      ".vscode/mcp.json",
      JSON.stringify({
        servers: {
          docs: {
            command: ["node", "./servers/ok.js"],
            [os]: {
              command: ["node", "./servers/missing-host.js"],
            },
          },
        },
      }),
    );
    write(root, "servers/ok.js", "export {}\n");
    const analysis = analyze({ dir: root });
    const host = analysis.facts.mcp.find((server) => server.platform === os);
    expect(host?.commandExists).toBe(false);
    expect(ruleIds(root)).toContain("mcp.command-missing");
  });

  test("VS Code flat-array hook with OS override and omitted type/command is discovered", () => {
    const root = tmpProject("agentscan-vscode-os-only-hook-");
    const os = hostOsKey();
    write(
      root,
      ".github/hooks/os-only.json",
      JSON.stringify({
        hooks: {
          PostToolUse: [{ [os]: "./scripts/missing-os-hook.sh" }],
        },
      }),
    );
    const analysis = analyze({ dir: root });
    expect(analysis.facts.hooks.some((h) => h.platform === os && h.scriptExists === false)).toBe(true);
    expect(ruleIds(root)).toContain("vscode.hook.missing-script");
  });
});
