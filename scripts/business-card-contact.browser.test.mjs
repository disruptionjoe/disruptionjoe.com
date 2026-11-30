import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { chromium } from "playwright";

const base = "http://127.0.0.1:4173";
const query = "sourcePage=%2Fcard&intent=30-Minute%20Discovery%20Call&utm_source=business_card&utm_medium=qr&utm_campaign=cards";
const startUrl = process.env.CARD_TEST_URL || `${base}/contact/?${query}`;

async function waitForServer() {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      const response = await fetch(base);
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("local preview did not start");
}

const server = process.env.CARD_TEST_URL ? null : spawn("python3", ["-m", "http.server", "4173", "--bind", "127.0.0.1"], {
  cwd: new URL("../", import.meta.url),
  stdio: "ignore"
});

let browser;
try {
  if (server) await waitForServer();
  browser = await chromium.launch({
    headless: true,
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE }
      : {})
  });
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  let submitted;
  const errors = [];
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("https://www.googletagmanager.com/**", (route) => route.fulfill({
    status: 200,
    contentType: "application/javascript",
    body: ""
  }));
  await page.route("**/api/contact", async (route) => {
    submitted = route.request().postDataJSON();
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: true, accepted: true }) });
  });

  await page.goto(startUrl, { waitUntil: "networkidle" });
  const loadedUrl = new URL(page.url());
  assert.equal(loadedUrl.pathname, "/contact/");
  assert.equal(loadedUrl.searchParams.get("sourcePage"), "/card");
  assert.equal(loadedUrl.searchParams.get("intent"), "30-Minute Discovery Call");
  assert.equal(loadedUrl.searchParams.get("utm_source"), "business_card");
  assert.equal(loadedUrl.searchParams.get("utm_medium"), "qr");
  assert.equal(loadedUrl.searchParams.get("utm_campaign"), "cards");
  await page.getByLabel("Name").fill("Business Card QA");
  await page.getByLabel("Email").fill("card-qa@example.com");
  await page.getByRole("button", { name: "Send Message" }).click();
  await page.locator("[data-contact-success]").waitFor({ state: "visible" });

  assert.equal(submitted.sourcePage, "/card");
  assert.equal(submitted.intent, "30-Minute Discovery Call");
  const pageView = await page.evaluate(() => window.dataLayer.map((entry) => Array.from(entry)).find((entry) => entry[0] === "event" && entry[1] === "page_view"));
  const campaignLocation = new URL(pageView[2].page_location);
  assert.equal(campaignLocation.searchParams.get("utm_source"), "business_card");
  assert.equal(campaignLocation.searchParams.get("utm_medium"), "qr");
  assert.equal(campaignLocation.searchParams.get("utm_campaign"), "cards");
  assert.deepEqual(errors, []);
} finally {
  if (browser) await browser.close();
  if (server) server.kill("SIGTERM");
}

console.log("Business card contact attribution browser acceptance passed.");
