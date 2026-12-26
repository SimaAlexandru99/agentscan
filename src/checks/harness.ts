import { join } from "node:path";
import { FENCE_BLOCK } from "../facts/text";
import { isShadowed } from "../facts/precedence";
import type { Facts } from "../facts/types";
import type { Evidence, Finding } from "../findings";
import { make } from "./make";

/**
 * Harness over-constraint checks, from Anthropic's "Unhobbling agent harnesses"
 * (2026-12-08): structure added for older models' weaknesses now gets in the
 * way. All **info** and heuristic — phrase matches, not defects.
 */

const REASON =
  "Heuristic from Anthropic's \"Unhobbling agent harnesses\" (2026-12-08): scaffolding written for older models over-constrains current ones. Keep structure only where it enforces a boundary or where order truly matters.";

/** More all-caps boosters than this in one file is flagged. */
const BOOSTER_LIMIT = 5;
const MAX_TURNS_FLOOR = 20;

const BOOSTER = /\b(?:IMPORTANT|MUST|CRITICAL|NEVER|ALWAYS|MANDATORY)\b/g;
const SCAFFOLD = /think (?:step[- ]by[- ]step|out loud)|<(?:thinking|brainstorm)>/i;
const RITUAL = /double[- ]check|re-?verify|verify after (?:every|each)/i;
// A reviewer CLI at a command position, so `.codex/hooks/x.sh` does not match.
const REVIEWER_CLI = /(?:^|[\s;&|(])(?:claude\s+(?:-p|--print)\b|codex\s|gemini\s+-p\b|aider\s|llm\s|opencode\s+run\b)/;
const EDIT_MATCHER = /\b(?:Edit|Write|MultiEdit)\b/;

type Prose = { subject: string; text: string; evidence: Evidence };

/** AGENTS.md / CLAUDE.md, Claude agent bodies and SKILL.md bodies. */
function proseFiles(facts: Facts): Prose[] {
  const out: Prose[] = [];
  for (const policy of facts.policyFiles) {
    if (policy.kind !== "vscode-instructions") {
      out.push({ subject: `policy:${policy.path}`, text: policy.text, evidence: { kind: "policy", value: policy.path } });
    }
  }
  for (const agent of facts.agents) {
    if (agent.body !== undefined && agent.fromPlugin !== true) {
      out.push({ subject: `agent:${agent.path}`, text: agent.body, evidence: { kind: "agent", value: agent.path } });
    }
  }
  for (const skill of facts.skills) {
    if (skill.body !== undefined) {
      const path = join(skill.path, "SKILL.md");
      out.push({ subject: `skill:${path}`, text: skill.body, evidence: { kind: "skill", value: path } });
    }
  }
  return out;
}

/** Text lines with fenced code blanked, so line numbers stay true. */
function proseLines(text: string): string[] {
  return text.replace(FENCE_BLOCK, (block) => block.replace(/[^\n]/g, "")).split("\n");
}

function boosters(file: Prose): Finding[] {
  const lines = proseLines(file.text);
  const hits: number[] = [];
  let count = 0;
  lines.forEach((line, i) => {
    const n = line.match(BOOSTER)?.length ?? 0;
    if (n > 0) {
      count += n;
      hits.push(i + 1);
    }
  });
  if (count <= BOOSTER_LIMIT) {
    return [];
  }
  return [
    make("harness.boosters", file.subject, {
      message: `${count} all-caps boosters (IMPORTANT, MUST, NEVER, ...)`,
      reason: `${REASON} Capitalised emphasis makes current models over-apply a rule; say why it matters instead.`,
      evidence: [
        file.evidence,
        { kind: "count", value: `boosters=${count}` },
        { kind: "threshold", value: String(BOOSTER_LIMIT) },
        { kind: "detail", value: `lines ${hits.slice(0, 5).join(", ")}` },
      ],
      suggest: "Rewrite the rules in plain sentences with the reason; keep caps for hard safety boundaries only",
    }),
  ];
}

/** First line matching `re`, with the matched phrase (it comes from our regex, not the file). */
function firstMatch(file: Prose, re: RegExp): { line: number; phrase: string } | undefined {
  const lines = proseLines(file.text);
  for (const [i, line] of lines.entries()) {
    const m = line.match(re);
    if (m !== null) {
      return { line: i + 1, phrase: m[0].toLowerCase() };
    }
  }
  return undefined;
}

function phraseFinding(
  file: Prose,
  ruleId: "harness.reasoning-scaffold" | "harness.verification-ritual",
  re: RegExp,
  why: string,
  suggest: string,
): Finding[] {
  const hit = firstMatch(file, re);
  if (hit === undefined) {
    return [];
  }
  return [
    make(ruleId, file.subject, {
      message: `Prescribes "${hit.phrase}" (line ${hit.line})`,
      reason: `${REASON} ${why}`,
      evidence: [file.evidence, { kind: "detail", value: `line ${hit.line}: ${hit.phrase}` }],
      suggest,
    }),
  ];
}

function perEditReviewer(facts: Facts): Finding[] {
  return facts.hooks
    .filter((hook) => {
      if (hook.event !== "PostToolUse" || isShadowed(hook)) {
        return false;
      }
      const m = hook.matcher;
      const onEdits = m === undefined || m === "" || m === "*" || EDIT_MATCHER.test(m);
      const llm =
        hook.handlerType === "agent" ||
        hook.handlerType === "prompt" ||
        (hook.command !== undefined && REVIEWER_CLI.test(hook.command));
      return onEdits && llm;
    })
    .map((hook) =>
      make("harness.per-edit-reviewer", `hook:${hook.path}:${hook.matcher ?? "*"}`, {
        message: `PostToolUse hook runs an LLM reviewer on every edit (matcher ${hook.matcher ?? "any"})`,
        reason: `${REASON} A review per tool call costs a model run per edit and interrupts work; one review of the finished change catches the same problems.`,
        evidence: [{ kind: "hook", value: hook.path }],
        suggest: "Move the review to a Stop hook or a single review of the finished change",
      }),
    );
}

function lowMaxTurns(facts: Facts): Finding[] {
  return facts.agents
    .filter((agent) => agent.maxTurns !== undefined && agent.maxTurns < MAX_TURNS_FLOOR && agent.fromPlugin !== true)
    .map((agent) =>
      make("harness.low-max-turns", `agent:${agent.path}`, {
        message: `Agent "${agent.name}" caps maxTurns at ${agent.maxTurns}`,
        reason: `${REASON} A tight turn cap stops an agent mid-task; current models manage their own effort.`,
        evidence: [
          { kind: "agent", value: agent.path },
          { kind: "count", value: `maxTurns=${agent.maxTurns}` },
          { kind: "threshold", value: String(MAX_TURNS_FLOOR) },
        ],
        suggest: "Raise or drop maxTurns unless the cap is a deliberate cost boundary",
      }),
    );
}

function deadReferenceFindings(facts: Facts): Finding[] {
  const files = [
    ...facts.policyFiles.map((p) => ({ subject: `policy:${p.path}`, dead: p.deadReferences, evidence: { kind: "policy" as const, value: p.path } })),
    ...facts.agents
      .filter((a) => a.fromPlugin !== true)
      .map((a) => ({ subject: `agent:${a.path}`, dead: a.deadReferences, evidence: { kind: "agent" as const, value: a.path } })),
  ];
  return files.flatMap((file) =>
    file.dead === undefined || file.dead.length === 0
      ? []
      : [
          make("harness.dead-reference", file.subject, {
            message: `Points at ${file.dead.length} missing file(s): ${file.dead.slice(0, 3).join(", ")}`,
            reason: `${REASON} A path that no longer exists sends the agent looking for a file it will not find.`,
            evidence: [file.evidence, ...file.dead.map((rel) => ({ kind: "missing" as const, value: rel }))],
            suggest: "Update or delete the stale path",
          }),
        ],
  );
}

export function checkHarness(facts: Facts): Finding[] {
  const prose = proseFiles(facts);
  return [
    ...prose.flatMap(boosters),
    ...prose.flatMap((file) =>
      phraseFinding(
        file,
        "harness.reasoning-scaffold",
        SCAFFOLD,
        "Current models reason on their own; required thinking tags or step-by-step prompts add tokens and may be declined.",
        "Delete the scaffold; use the effort setting if more reasoning is needed",
      ),
    ),
    ...prose.flatMap((file) =>
      phraseFinding(
        file,
        "harness.verification-ritual",
        RITUAL,
        "Repeated verification after every step costs turns; one completion check (a Stop hook or done criteria) does the job.",
        "Replace per-step re-checks with one completion check",
      ),
    ),
    ...perEditReviewer(facts),
    ...lowMaxTurns(facts),
    ...deadReferenceFindings(facts),
  ];
}
