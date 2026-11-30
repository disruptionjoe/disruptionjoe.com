import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const html = await readFile(new URL("../services/index.html", import.meta.url), "utf8");
const script = await readFile(new URL("../assets/help-experience.js", import.meta.url), "utf8");
const catalogue = JSON.parse(await readFile(new URL("../assets/facilitation-playbook-data.json", import.meta.url), "utf8"));

function section(id) {
  const start = html.indexOf(`id="${id}"`);
  const next = html.indexOf("<section", start + 1);
  return html.slice(start, next < 0 ? undefined : next);
}

test("How I Can Help presents the six approved sections in order", () => {
  const headings = [
    "From one focused hour to a full offsite.",
    "Momentum Sessions",
    "Workshops",
    "Offsites",
    "AI activation",
    "Not sure which you need?",
  ];
  let position = -1;
  for (const heading of headings) {
    const next = html.indexOf(heading, position + 1);
    assert.ok(next > position, `missing or out-of-order heading: ${heading}`);
    position = next;
  }

  for (const removed of [
    "A better way of working together.",
    "What difference could a better conversation make?",
    "Already know the conversation you need?",
    "The Conversation Playbook",
    "Beyond a single session.",
    "Two ways to get started.",
  ]) assert.doesNotMatch(html, new RegExp(removed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
});

test("opening links jump to all four service sections", () => {
  const expected = [
    ["#momentum-sessions", "A single <strong>Momentum Session</strong> to tackle one challenge."],
    ["#workshops", "A <strong>workshop</strong> of several sessions strung together."],
    ["#offsites", "An <strong>offsite</strong> that moves a whole leadership team."],
    ["#ai-activation", "Hands-on help getting <strong>AI</strong> to pay off."],
  ];
  for (const [href, copy] of expected) {
    assert.match(html, new RegExp(`href="${href}"[\\s\\S]*?${copy.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`));
  }
});

test("Momentum Sessions has the exact nine-card Prioritize the Backlog walkthrough", () => {
  const markup = section("momentum-sessions");
  const titles = [
    "Category Sort", "Silent Capture", "Heat Map", "Silent Scoring",
    "Trade-Off Assessment", "Decider Call", "Noted Dissent",
    "Commitment &amp; Owner", "How it ends is up to you.",
  ];
  assert.equal((markup.match(/data-slider-card/g) ?? []).length, 9);
  let position = -1;
  for (const title of titles) {
    const next = markup.indexOf(title, position + 1);
    assert.ok(next > position, `missing or out-of-order Momentum card: ${title}`);
    position = next;
  }
  assert.match(markup, /28 minutes of plays\. The conventional way takes over 2 hours\./);
  assert.match(markup, /href="\/playbook\/">Browse the playbook →<\/a>/);
  assert.doesNotMatch(markup, />Dot Vote</);
});

test("Workshops has the nine approved paths in order", () => {
  const markup = section("workshops");
  const titles = [
    "Planning season.", "Getting unstuck.", "Leading through change.",
    "Making a big call.", "Launching something new.", "Setting strategy.",
    "Getting a team back on track.", "Testing a new opportunity.",
    "Planning when nothing is certain.",
  ];
  assert.equal((markup.match(/data-slider-card/g) ?? []).length, 9);
  let position = -1;
  for (const title of titles) {
    const next = markup.indexOf(title, position + 1);
    assert.ok(next > position, `missing or out-of-order workshop: ${title}`);
    position = next;
  }
  assert.match(markup, /Every workshop is designed around your situation\. These are just a few common paths\./);
});

test("playbook counts are grounded in the public catalogue", () => {
  assert.equal(catalogue.meta.counts.sessions, 29);
  assert.equal(catalogue.meta.counts.plays, 40);
  assert.match(html, new RegExp(`data-playbook-session-count>${catalogue.meta.counts.sessions}<`));
  assert.match(html, new RegExp(`data-playbook-play-count>${catalogue.meta.counts.plays}<`));
  assert.match(script, /facilitation-playbook-data\.json/);
  assert.match(script, /counts\.sessions/);
  assert.match(script, /counts\.plays/);
});

test("AI activation and closing use the approved calls to action", () => {
  const ai = section("ai-activation");
  for (const title of [
    "AI: Where Do We Start?",
    "AI: Define Our Strategy",
    "AI: Increasing Capability",
    "AI: Measuring Results",
  ]) assert.equal(ai.match(new RegExp(title.replace(/[?]/g, "\\?"), "g"))?.length, 1);

  assert.match(html, /That's what the free 30-minute discovery call is for\./);
  assert.match(html, /<a class="btn primary" href="\/contact\/">Contact Joe<\/a>/);
  assert.match(html, /<a class="help-pricing-link" href="\/pricing\/">See pricing<\/a>/);
});

test("commercial shell remains and public copy contains no em dash", () => {
  assert.match(html, /<nav class="site-nav commercial-nav"[\s\S]*?Pricing[\s\S]*?Contact Joe/);
  assert.match(html, /<footer class="footer">[\s\S]*?Pricing[\s\S]*?Contact Joe/);
  assert.doesNotMatch(html, /—/);
});
