// WI-311: the sitemap, each page's canonical tag and llms.txt agree on one
// address per page (no trailing slash).
import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const origin = "https://www.disruptionjoe.com";
const skip = new Set(["implementation-notes", "runs", "node_modules", "scripts", "assets", "api", ".git", ".claude", ".playwright-mcp"]);
const read = (file) => readFile(path.join(root, file), "utf8");

function fileFor(url) {
  const route = url.slice(origin.length);
  return route === "/" ? "index.html" : `${route.slice(1)}/index.html`;
}

async function pages(dir = "") {
  const found = [];
  for (const entry of await readdir(path.join(root, dir), { withFileTypes: true })) {
    const rel = dir ? `${dir}/${entry.name}` : entry.name;
    if (entry.isDirectory() && !skip.has(entry.name)) found.push(...await pages(rel));
    else if (entry.name === "index.html") found.push(rel);
  }
  return found;
}

const noindex = (html) => /<meta name="robots" content="[^"]*noindex/.test(html);
const canonical = (html) => html.match(/<link rel="canonical" href="([^"]+)">/)?.[1];

const [sitemap, llms, config] = await Promise.all([read("sitemap.xml"), read("llms.txt"), read("vercel.json")]);
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const redirected = new Set(JSON.parse(config).redirects.map((rule) => rule.source));

test("one address form: no trailing slash", () => {
  assert.equal(JSON.parse(config).trailingSlash, false);
  for (const url of urls) assert.ok(url === `${origin}/` || !url.endsWith("/"), `${url} ends with a slash`);
});

test("every sitemap address is an indexable page whose canonical matches", async () => {
  for (const url of urls) {
    const file = fileFor(url);
    assert.ok(existsSync(path.join(root, file)), `${url} has no page`);
    const html = await read(file);
    assert.ok(!noindex(html), `${url} is noindex but listed`);
    assert.equal(canonical(html), url, `${file} canonical`);
  }
});

test("every indexable page is in the sitemap", async () => {
  const listed = new Set(urls.map(fileFor));
  for (const file of await pages()) {
    const route = file === "index.html" ? "/" : `/${path.dirname(file)}`;
    if (redirected.has(route)) continue;
    const html = await read(file);
    if (noindex(html)) continue;
    assert.ok(listed.has(file), `${file} is indexable but not in the sitemap`);
  }
});

test("llms.txt links only listed pages or home-page floors", () => {
  const links = [...llms.matchAll(/\]\((https:\/\/www\.disruptionjoe\.com[^)]*)\)/g)].map((match) => match[1]);
  assert.ok(links.length > 0);
  for (const link of links) {
    if (link.includes("#")) assert.ok(link.startsWith(`${origin}/#`), `${link} is a fragment outside the home page`);
    else assert.ok(urls.includes(link), `${link} is not in the sitemap`);
  }
});
