import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
const destination = "https://www.disruptionjoe.com/contact?sourcePage=%2Fcard&intent=30-Minute%20Discovery%20Call&utm_source=business_card&utm_medium=qr&utm_campaign=cards";

test("business card paths use exact changeable 302 redirects", async () => {
  const config = JSON.parse(await readFile(new URL("vercel.json", root), "utf8"));
  const rules = config.redirects.filter((rule) => rule.source === "/card" || rule.source === "/card/");

  assert.deepEqual(rules.map((rule) => rule.source), ["/card", "/card/"]);
  rules.forEach((rule) => {
    assert.equal(rule.destination, destination);
    assert.equal(rule.statusCode, 302);
    assert.equal(Object.hasOwn(rule, "permanent"), false);
  });
});

test("business card QR assets are print-ready with a four-module quiet zone", async () => {
  const [svg, png] = await Promise.all([
    readFile(new URL("assets/print/business-card-qr.svg", root), "utf8"),
    readFile(new URL("assets/print/business-card-qr.png", root))
  ]);

  assert.match(svg, /viewBox="0 0 41 41"/);
  assert.match(svg, /<rect x="0" y="0" width="41" height="41" fill="#ffffff"\/>/);
  assert.match(svg, /<g id="Pattern" transform="translate\(4,4\)">/);
  assert.match(svg, /fill="#000000"/);

  assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 1200);
  assert.equal(png[24], 1, "PNG uses one-bit black and white samples");
  assert.equal(png[25], 0, "PNG uses grayscale without a color palette");
});
