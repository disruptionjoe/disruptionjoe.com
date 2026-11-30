import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const plainText = (html) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

test("rider page is an unlisted six-slide alternating experience", async () => {
  const [html, css, client, sitemap] = await Promise.all([
    read("ride/index.html"),
    read("assets/ride.css"),
    read("assets/ride.js"),
    read("sitemap.xml")
  ]);
  assert.equal((html.match(/data-slide="[1-6]"/g) || []).length, 6);
  assert.equal((html.match(/ride-slide-comfort/g) || []).length, 3);
  assert.equal((html.match(/ride-slide-business/g) || []).length, 3);
  assert.deepEqual(Array.from(html.matchAll(/<section class="[^"]*ride-slide-(comfort|business)[^"]*" data-slide="(\d)"/g), (match) => match[1]), ["comfort", "business", "comfort", "business", "comfort", "business"]);
  for (let index = 1; index <= 6; index += 1) assert.match(html, new RegExp(`0${index} /`));
  assert.match(html, /meta name="robots" content="noindex, nofollow"/);
  assert.match(html, /\/analytics\.js\?v=20261124-conversion-v1/);
  assert.doesNotMatch(html + css + client, /\bU[bB][eE][rR]\b/);
  assert.doesNotMatch(html, /site-nav|Primary navigation/);
  assert.doesNotMatch(sitemap, /\/ride\/?/);
  assert.doesNotMatch(html + css + client, /—/);
});

test("ride route replaces the legacy redirect and has response noindex", async () => {
  const config = JSON.parse(await read("vercel.json"));
  assert.ok(config.rewrites.some((rule) => rule.source === "/ride" && rule.destination === "/ride/index.html"));
  assert.ok(config.rewrites.some((rule) => rule.source === "/ride/" && rule.destination === "/ride/index.html"));
  assert.ok(!config.redirects.some((rule) => rule.source === "/ride" || rule.source.startsWith("/ride/")));
  for (const source of ["/ride", "/ride/:match*"]) {
    const rule = config.headers.find((entry) => entry.source === source);
    assert.ok(rule, `missing header rule for ${source}`);
    assert.ok(rule.headers.some((header) => header.key === "X-Robots-Tag" && header.value === "noindex, nofollow"));
  }
});

test("all approved rider-facing copy is present", async () => {
  const text = plainText(await read("ride/index.html"));
  const required = [
    "Welcome aboard. I'm Joe.",
    "Make yourself comfortable:",
    "Chargers are back there for you.",
    "There's a seat heater back there too.",
    "The center armrest folds down.",
    "Prefer a certain route or temperature? Just let me know.",
    "When I'm not driving, I help people solve business problems.",
    "I've built a playbook that makes team conversations incredibly productive.",
    "I love hearing about people's business challenges. If you have one on your mind, I'm happy to talk it through on this ride. No pressure, no commitment.",
    "Your ride, your soundtrack.",
    "Join my Spotify Jam. Just open the Spotify app. An invite should pop up, and you can add songs to the queue even if you don't pay for Spotify yourself.",
    "No Spotify? No problem. Name an artist or song, and I'll start a station of music like it.",
    "Prefer quiet? That's fine too.",
    "One hour. Built to move.",
    "My playbook borrows the best of Google's Design Sprint, Atlassian's Team Playbook and Liberating Structures.",
    "It's shaped by years in technology startups, cross-consortium governance and community building, where I learned that the stakes, people and subject matter change, but the underlying challenge stays the same.",
    "Momentum Sessions are one-hour sessions with a clearly defined outcome, structured to actually get you there, with the best your team has to offer.",
    "Born and raised in Chicago.",
    "Happy to chat, or happy to let you ride in peace. A few things I could talk about all day:",
    "Music. My favorite is John Frusciante, but I like a little of everything, and I really dig the theory and the gear.",
    "Physics and unification theories. I'm not a trained physicist, but I can go pretty deep.",
    "Civic tech. Especially using AI and blockchains to build better governance.",
    "Chicago. Questions about the neighborhood we're in, the city's history, or need a good recommendation? Just ask.",
    "Low risk. Easy to start.",
    "Most consultants ask for a big commitment before you've seen them work. I think that's backwards. I want to earn the next hour.",
    "Free 30-minute discovery call",
    "First $20 · Second $50 · Third $100 · Fourth $200 · Fifth onward $400 · regular rate"
  ];
  required.forEach((copy) => assert.ok(text.includes(copy), `missing approved copy: ${copy}`));
  assert.match(await read("ride/index.html"), /assets\/joe-headshot\.jpg/);
  assert.match(await read("assets/ride.css"), /ai-enablement-architecture-chicago-4\.jpg/);
  assert.doesNotMatch(text, /Settle in|Help yourself|What I'm building|One-hour sessions\. Continue only when it is useful\./);
});

test("playbook names and counts match the published data", async () => {
  const [html, client, rawData] = await Promise.all([
    read("ride/index.html"),
    read("assets/ride.js"),
    read("assets/facilitation-playbook-data.json")
  ]);
  const data = JSON.parse(rawData);
  const expected = new Map([
    ["WS-008", "Prioritize the Backlog"],
    ["WS-021", "Make a Tough Decision"],
    ["WS-001", "Find the Real Problem"]
  ]);
  for (const [id, title] of expected) {
    assert.equal(data.sessions.find((session) => session.id === id)?.title, title);
    assert.match(html, new RegExp(`data-session-id="${id}">${title}`));
  }
  assert.equal(data.meta.counts.sessions, 29);
  assert.equal(data.meta.counts.plays, 40);
  assert.match(html, /data-count="sessions">29 sessions/);
  assert.match(html, /data-count="plays">40 plays/);
  assert.match(client, /facilitation-playbook-data\.json/);
});

test("two QR handoffs carry the correct per-slide attribution", async () => {
  const html = await read("ride/index.html");
  for (const asset of ["qr-overview.svg", "qr-contact.svg"]) assert.match(await read("assets/ride/" + asset), /<svg/);
  assert.equal((html.match(/class="qr-card"/g) || []).length, 2);
  for (const slide of [2, 6]) assert.match(html, new RegExp(`utm_content=slide_${slide}`));
  assert.doesNotMatch(html, /utm_content=slide_4/);
  assert.equal((html.match(/utm_source=ride_tablet/g) || []).length, 2);
  assert.equal((html.match(/utm_medium=qr/g) || []).length, 2);
  assert.equal((html.match(/utm_campaign=ride_page/g) || []).length, 2);
  assert.match(html, /sourcePage=%2Fride%2Fslide-6/);
  assert.doesNotMatch(html, /qr-work\.svg/);
});

test("slideshow timing, book animation and reduced motion meet the kiosk contract", async () => {
  const [html, client, css] = await Promise.all([read("ride/index.html"), read("assets/ride.js"), read("assets/ride.css")]);
  assert.match(client, /DEFAULT_SLIDE_DELAY = 9000/);
  assert.match(client, /data-slide-duration/);
  assert.match(html, /data-slide="4" data-slide-duration="15000"/);
  assert.match(client, /document\.hidden/);
  assert.match(client, /visibilitychange/);
  assert.match(client, /slide\.inert = !active/);
  assert.match(client, /classList\.toggle\("is-paused", paused\)/);
  for (const key of ["ArrowLeft", "ArrowRight", "Spacebar"]) assert.match(client, new RegExp(key));
  for (const control of ["data-previous", "data-toggle", "data-next"]) assert.match(html, new RegExp(control));
  assert.match(css, /13\.5s ease-in-out infinite/);
  assert.match(css, /animation-play-state: paused/);
  for (const page of ["one", "two", "three", "four"]) assert.match(css, new RegExp(`@keyframes turn-page-${page}`));
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /book-page:nth-child\(2\)[\s\S]*book-page:nth-child\(4\)[\s\S]*display: none/);
});

test("ride attribution is allowlisted, session scoped and carried to contact", async () => {
  const site = await read("assets/site.js");
  assert.match(site, /djc-ride-attribution-v1/);
  assert.match(site, /utm_source.*ride_tablet/);
  assert.match(site, /utm_medium.*qr/);
  assert.match(site, /utm_campaign.*ride_page/);
  assert.match(site, /\["slide_2", "slide_6"\]/);
  assert.doesNotMatch(site, /\["slide_2", "slide_4", "slide_6"\]/);
  assert.match(site, /rideSourcePage \|\| sourcePageParam \|\| window\.location\.pathname/);
});
