/** Which names on a vendor's hooks page look like events agentscan does not know. */

/**
 * PascalCase names on the hooks page that have been reviewed and are not hook
 * events. Add a name here only after checking the page, with the reason.
 */
const REVIEWED_NOT_EVENTS = new Set([
  // A tool name. The event that fires when it is called is `TaskCreated`.
  "TaskCreate",
  // A tool name mentioned on TaskCompleted; the event is still `TaskCompleted`.
  "TaskUpdate",
  // A tool a subagent calls to hand its report back (auto mode); hooks match it by tool name. Checked 2026-11-14.
  "SubagentHandback",
  // A tool name in the matcher table. Checked 2026-12-26.
  "Bash",
  // A key name in the interrupt table. Checked 2026-12-26.
  "Esc",
]);

/**
 * Names the hooks page presents as events, minus the ones we already know.
 *
 * The page is prose plus tables, so this cannot be exact: it collects
 * PascalCase tokens that appear in backticks or table cells and filters to
 * plausible event shapes. Expect a few non-events in the output.
 */
function candidateEvents(html: string): Set<string> {
  const out = new Set<string>();
  for (const m of html.matchAll(/\b([A-Z][a-z]+(?:[A-Z][a-z]+){1,3})\b/g)) {
    const name = m[1];
    if (name !== undefined) {
      out.add(name);
    }
  }
  return out;
}

/**
 * One-word names (`Stop`, `Interrupt`) that are the whole first cell of a table
 * row, which is how the event table writes them. Elsewhere one capitalised word
 * is prose.
 */
function singleWordRowNames(html: string): string[] {
  return [...html.matchAll(/<tr[^>]*>\s*<td[^>]*>\s*<code[^>]*>([A-Z][a-z]+)<\/code>\s*<\/td>/g)].map(
    (m) => m[1] as string,
  );
}

/** Names the page ties to hooks, minus the ones we know; filtered to keep the noise survivable. */
export function newEventCandidates(html: string, known: ReadonlySet<string>): string[] {
  const multiWord = [...candidateEvents(html)].filter(
    (name) =>
      !known.has(name) &&
      !REVIEWED_NOT_EVENTS.has(name) &&
      new RegExp(`\`${name}\`|\\| *${name} *\\|`).test(html) &&
      /^(?:Pre|Post|Session|Subagent|Task|User|Permission|Tool|Stop|Notification|Config|Cwd|Directory|File|Worktree|Elicitation|Message|Instructions|Teammate|Setup)/.test(
        name,
      ),
  );
  const singleWord = singleWordRowNames(html).filter((name) => !known.has(name) && !REVIEWED_NOT_EVENTS.has(name));
  return [...new Set([...multiWord, ...singleWord])];
}
