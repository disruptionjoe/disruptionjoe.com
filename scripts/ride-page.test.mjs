import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const plainText = (html) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

test("rider page is an unlisted six-slide experience with rider slides first", async () => {
  const [html, css, client, sitemap] = await Promise.all([
    read("ride/index.html"),
    read("assets/ride.css"),
    read("assets/ride.js"),
    read("sitemap.xml")
  ]);
  assert.equal((html.match(/data-slide="[1-6]"/g) || []).length, 6);
  assert.equal((html.match(/ride-slide-comfort/g) || []).length, 3);
  assert.equal((html.match(/ride-slide-business/g) || []).length, 3);
  assert.deepEqual(Array.from(html.matchAll(/<section class="[^"]*ride-slide-(comfort|business)[^"]*" data-slide="(\d)"/g), (match) => match[1]), ["comfort", "comfort", "comfort", "business", "business", "business"]);
  for (let index = 1; index <= 6; index += 1) assert.match(html, new RegExp(`0${index} /`));
  assert.deepEqual(Array.from(html.matchAll(/class="slide-index" aria-hidden="true">0\d \/ ([^<]+)</g), (match) => match[1]), ["Welcome", "Music", "Chicago", "Invitation", "Playbook", "Start small"]);
  assert.match(html, /meta name="robots" content="noindex, nofollow"/);
  assert.match(html, /\/analytics\.js\?v=20261124-conversion-v1/);
  assert.equal((html.match(/\bU[bB][eE][rR]\b/g) || []).length, 1);
  assert.match(html, /<h2 id="slide-4-title">Outside of Uber<\/h2>/);
  assert.doesNotMatch(css + client, /\bU[bB][eE][rR]\b/);
  assert.doesNotMatch(html, /help people solve business problems|incredibly productive|love hearing about people's business challenges/);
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
    "Outside of Uber",
    "My background includes starting businesses, product and operations leadership at startups, and a lot of facilitation across industries.",
    "I'm currently building my independent consulting business, focused on helping teams have more productive conversations.",
    "I'd love to hear about the challenges your team or industry is facing. No pitch, just a good conversation during the ride.",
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
    "Physics and unification theories. I'm not a trained physicist, but I can go pretty deep, and I have public GitHub repositories you can see.",
    "Civic tech. Especially using AI and blockchains to build better governance.",
    "Chicago. Questions about the neighborhood we're in, the city's history, or need a good recommendation? Just ask.",
    "Low risk. Easy to start.",
    "Most consultants ask for a big commitment before you've seen them work. I think that's backwards. I want to earn the next hour.",
    "Free 30-minute discovery call"
  ];
  required.forEach((copy) => assert.ok(text.includes(copy), `missing approved copy: ${copy}`));
  assert.match(await read("ride/index.html"), /assets\/joe-headshot\.jpg/);
  assert.match(await read("ride/index.html"), /assets\/ride\/business-card-threshold\.png/);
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

test("both QR handoffs use the approved overview destination", async () => {
  const html = await read("ride/index.html");
  assert.match(await read("assets/ride/qr-overview.svg"), /<svg/);
  assert.equal((html.match(/class="qr-card"/g) || []).length, 2);
  assert.equal((html.match(/utm_content=slide_2/g) || []).length, 2);
  assert.doesNotMatch(html, /utm_content=slide_6/);
  assert.doesNotMatch(html, /utm_content=slide_4/);
  assert.equal((html.match(/utm_source=ride_tablet/g) || []).length, 2);
  assert.equal((html.match(/utm_medium=qr/g) || []).length, 2);
  assert.equal((html.match(/utm_campaign=ride_page/g) || []).length, 2);
  assert.doesNotMatch(html, /sourcePage=%2Fride%2Fslide-6/);
  assert.equal((html.match(/assets\/ride\/qr-overview\.svg/g) || []).length, 2);
  assert.match(html, /Connect on LinkedIn too\./);
  assert.doesNotMatch(html, /LinkedIn, too/);
  assert.doesNotMatch(html, /qr-work\.svg/);
});

test("slideshow timing, book animation and reduced motion meet the kiosk contract", async () => {
  const [html, client, css] = await Promise.all([read("ride/index.html"), read("assets/ride.js"), read("assets/ride.css")]);
  assert.match(client, /DEFAULT_SLIDE_DELAY = 15000/);
  assert.match(client, /data-slide-duration/);
  assert.doesNotMatch(html, /data-slide-duration=/);
  assert.match(client, /document\.hidden/);
  assert.match(client, /visibilitychange/);
  assert.match(client, /slide\.inert = !active/);
  assert.match(client, /classList\.toggle\("is-paused", paused\)/);
  for (const key of ["ArrowLeft", "ArrowRight", "Spacebar"]) assert.match(client, new RegExp(key));
  for (const control of ["data-previous", "data-toggle", "data-next"]) assert.match(html, new RegExp(control));
  assert.match(client, /BOOK_DELAY = 2800/);
  assert.equal((html.match(/data-book-page/g) || []).length, 5);
  assert.match(html, /book-page book-cover is-current[^>]*data-book-page[^>]*aria-hidden="false"/);
  assert.match(css, /\.book-page\.is-current/);
  assert.match(css, /transition: transform 520ms ease, opacity 300ms ease, visibility 520ms/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /\.book-cover,[\s\S]*\.book-last[\s\S]*opacity: 1/);
});

test("physical-tablet review corrections are represented in source", async () => {
  const [html, css, spotify] = await Promise.all([
    read("ride/index.html"),
    read("assets/ride.css"),
    read("assets/ride/spotify-logo.svg")
  ]);
  const welcome = html.match(/<div class="welcome-layout">([\s\S]*?)<\/div>\s*<\/section>/)?.[1] || "";
  assert.ok(welcome.indexOf("welcome-copy") < welcome.indexOf("joe-portrait"), "welcome text must precede the right-side portrait");
  assert.match(html, /class="music-layout"/);
  assert.match(html, /assets\/ride\/spotify-logo\.svg/);
  assert.doesNotMatch(html, /sound-lines/);
  assert.match(spotify, /#1ed760/);
  assert.match(html, /class="chicago-layout"[\s\S]*class="chicago-doorway"[\s\S]*business-card-threshold\.png/);
  assert.doesNotMatch(html, /ai-enablement-architecture-chicago-4\.jpg/);
  assert.match(css, /\.chicago-layout \{ grid-template-columns: minmax\(0, 2fr\) minmax\(14rem, 1fr\)/);
  assert.match(html, /Introductory pricing/);
  assert.match(html, /See the value before you pay the full rate\./);
  for (const [label, price] of [["First", "$20"], ["Second", "$50"], ["Third", "$100"], ["Fourth", "$200"], ["Fifth onward", "$400"]]) {
    assert.ok(plainText(html).includes(`${label} ${price}`), `missing pricing step ${label} ${price}`);
  }
  assert.match(html, /Fifth onward[\s\S]*\$400[\s\S]*regular rate/);
  assert.doesNotMatch(css, /The six-slide passenger experience uses the existing shell/);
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
