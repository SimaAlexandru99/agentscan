import { describe, expect, test } from "bun:test";
import { newEventCandidates } from "../../scripts/hook-event-candidates";

const row = (name: string, text = "When it fires") =>
  `<tr><td style="text-align:left"><code>${name}</code></td><td>${text}</td></tr>`;

describe("newEventCandidates", () => {
  test("reports a one-word event that is the whole first cell of a table row", () => {
    expect(newEventCandidates(`<table>${row("Interrupt")}${row("Stop")}</table>`, new Set(["Stop"]))).toEqual(["Interrupt"]);
  });

  test("ignores one-word code in prose, in later cells, and with other text beside it", () => {
    const html = `<p><code>Monitor</code></p><tr><td>x</td><td><code>Later</code></td></tr><tr><td><code>Beside</code> text</td></tr>`;
    expect(newEventCandidates(html, new Set())).toEqual([]);
  });

  test("ignores names reviewed as tools", () => {
    expect(newEventCandidates(row("Bash") + row("Esc"), new Set())).toEqual([]);
  });

  test("still reports multi-word names in backticks and markdown tables", () => {
    expect(newEventCandidates("`PreFancyThing` and | PostFancyThing |", new Set())).toEqual(["PreFancyThing", "PostFancyThing"]);
  });
});
