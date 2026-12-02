import { parseArgs } from "node:util";
import { runCheck } from "./commands/check";
import { runDemo } from "./commands/demo";
import { runExplain } from "./commands/explain";
import { runInit } from "./commands/init";
import type { CommandResult } from "./commands/result";
import { runRulesCommand } from "./commands/rules";
import { shouldColour } from "./report/ansi";
import { copyToClipboard } from "./report/clipboard";
import { safe } from "./report/safe";
import { failOnSchema, outputFormatSchema } from "./config/schema";
import { VERSION } from "./version";

function printHelp(): void {
  const text = `agentscan v${VERSION}

Usage:
  agentscan                            scan the current directory
  agentscan check [dir] [options]
  agentscan demo                       one-shot fixture (no project required)
  agentscan explain <findingId> [dir]
  agentscan rules [dir]
  agentscan init [dir] [--force]
  agentscan --version
  agentscan --help


check options:
  --json                 JSON report (alias for --output json)
  --output <format>      human (default) | json | prompt
                         prompt: a paste-ready handoff for a fixing agent
  --copy                 Also copy the report to the system clipboard
  --no-color             Never colour, even on a terminal (also: NO_COLOR=1)
  --quiet                Summary only
  --verbose              Show info findings and each finding's id
  --fail-on <level>      never | warning | error (default: never)
  --fail-under <0-100>   Fail when the score drops below this floor
  --global               Also scan global skill dirs
  --global-only          Scan only the global locations, no project
  --config <path>        Config file path

rules options:
  --json                 Every rule with its provenance, source, and read date

init options:
  --force                Overwrite existing .agentscanrc.json
`;
  process.stdout.write(`${text}\n`);
}

function emit(result: CommandResult): number {
  if (result.stderr !== undefined && result.stderr.length > 0) {
    process.stderr.write(result.stderr);
  }
  if (result.stdout.length > 0) {
    process.stdout.write(result.stdout);
  }
  return result.exitCode;
}

export async function main(argv: string[]): Promise<number> {
  let values: {
    json?: boolean;
    output?: string;
    copy?: boolean;
    "no-color"?: boolean;
    quiet?: boolean;
    verbose?: boolean;
    "fail-on"?: string;
    "fail-under"?: string;
    global?: boolean;
    "global-only"?: boolean;
    config?: string;
    force?: boolean;
    help?: boolean;
    version?: boolean;
  };
  let positionals: string[];

  try {
    const parsed = parseArgs({
      args: argv,
      options: {
        json: { type: "boolean", default: false },
        output: { type: "string" },
        copy: { type: "boolean", default: false },
        "no-color": { type: "boolean", default: false },
        quiet: { type: "boolean", default: false },
        verbose: { type: "boolean", default: false },
        "fail-on": { type: "string" },
        "fail-under": { type: "string" },
        // No default: absent must be `undefined` so `?? config.includeGlobal`
        // in analyze() can fall through. With `default: false` the flag always
        // overwrote the config key, making `includeGlobal` unreachable.
        global: { type: "boolean" },
        "global-only": { type: "boolean", default: false },
        config: { type: "string" },
        force: { type: "boolean", default: false },
        help: { type: "boolean", short: "h", default: false },
        version: { type: "boolean", short: "V", default: false },
      },
      allowPositionals: true,
      strict: true,
    });
    values = parsed.values;
    positionals = parsed.positionals;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    process.stderr.write(`${safe(message)}\n`);
    return 2;
  }

  if (values.version) {
    process.stdout.write(`${VERSION}\n`);
    return 0;
  }

  if (values.help) {
    printHelp();
    return 0;
  }

  // No subcommand means scan the current directory. Someone who ran
  // `npx @chimix/agentscan@latest` to find out what this does should see their
  // own project's findings, not a usage screen; `--help` still prints one.
  const command = positionals[0] ?? "check";

  try {
    switch (command) {
      case "check": {
        const dir = positionals[1];
        const failOnRaw = values["fail-on"];
        const failOn = failOnSchema.safeParse(failOnRaw);
        if (failOnRaw !== undefined && !failOn.success) {
          process.stderr.write(
            `Invalid --fail-on value: ${safe(failOnRaw)} (use never|warning|error)\n`,
          );
          return 2;
        }
        const failUnderRaw = values["fail-under"];
        let failUnder: number | undefined;
        if (failUnderRaw !== undefined) {
          failUnder = Number(failUnderRaw);
          if (!Number.isInteger(failUnder) || failUnder < 0 || failUnder > 100) {
            process.stderr.write(
              `Invalid --fail-under value: ${safe(failUnderRaw)} (use 0-100)\n`,
            );
            return 2;
          }
        }
        const outputRaw = values.output;
        const output = outputFormatSchema.safeParse(outputRaw);
        if (outputRaw !== undefined && !output.success) {
          process.stderr.write(
            `Invalid --output value: ${safe(outputRaw)} (use human|json|prompt)\n`,
          );
          return 2;
        }
        const result = runCheck({
          dir,
          // `--output` wins; `--json` is its alias.
          ...(output.success ? { output: output.data } : values.json === true ? { output: "json" as const } : {}),
          quiet: values.quiet,
          verbose: values.verbose,
          ...(failOn.success ? { failOn: failOn.data } : {}),
          ...(failUnder === undefined ? {} : { failUnder }),
          global: values.global,
          globalOnly: values["global-only"],
          configPath: values.config,
          colour: shouldColour({
            isTTY: process.stdout.isTTY === true,
            env: process.env,
            noColorFlag: values["no-color"],
          }),
        });
        const code = emit(result);
        if (values.copy === true) {
          // stderr, so `--copy` stays composable with `> file` and `| tool`.
          // A clipboard miss does not change the exit code: the scan is what
          // was asked for, and its result is already on stdout.
          // The plain render when one exists: escape codes pasted into an
          // issue are worse than no colour.
          const copied = await copyToClipboard(result.plain ?? result.stdout);
          process.stderr.write(
            copied.ok
              ? `Copied to clipboard via ${copied.tool}.\n`
              : `Could not copy: ${safe(copied.reason)}. Redirect instead: agentscan check > report.md\n`,
          );
        }
        return code;
      }
      case "explain": {
        const findingId = positionals[1];
        if (findingId === undefined || findingId.length === 0) {
          process.stderr.write("Usage: agentscan explain <findingId> [dir]\n");
          return 2;
        }
        return emit(
          runExplain(findingId, {
            dir: positionals[2],
            global: values.global,
            globalOnly: values["global-only"],
            configPath: values.config,
          }),
        );
      }
      case "rules": {
        return emit(
          runRulesCommand({
            dir: positionals[1],
            configPath: values.config,
            json: values.json,
          }),
        );
      }
      case "init": {
        return emit(runInit(positionals[1], { force: values.force }));
      }
      case "demo": {
        return emit(runDemo());
      }
      case "help":
        printHelp();
        return 0;
      case "version":
        process.stdout.write(`${VERSION}\n`);
        return 0;
      default:
        process.stderr.write(`Unknown command: ${safe(command)}\n`);
        printHelp();
        return 2;
    }
  } catch (err) {
    // A fatal message can quote a path from the scanned tree, and a POSIX
    // filename may contain a newline or an escape sequence.
    const message = err instanceof Error ? err.message : String(err);
    process.stderr.write(`${safe(message)}\n`);
    return 2;
  }
}

if (import.meta.main) {
  const code = await main(process.argv.slice(2));
  process.exit(code);
}
