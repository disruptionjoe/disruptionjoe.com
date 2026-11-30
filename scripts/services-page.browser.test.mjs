import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { chromium, webkit } from "playwright";

const base = "http://127.0.0.1:4173";
const startUrl = process.env.SERVICES_TEST_URL || `${base}/services/`;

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

const server = process.env.SERVICES_TEST_URL ? null : spawn("python3", ["-m", "http.server", "4173", "--bind", "127.0.0.1"], {
  cwd: new URL("../", import.meta.url),
  stdio: "ignore",
});

const variants = [
  { name: "desktop Chrome", engine: chromium, context: { viewport: { width: 1440, height: 900 } } },
  { name: "iPhone-sized Safari WebKit", engine: webkit, context: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
];

try {
  if (server) await waitForServer();

  for (const variant of variants) {
    const browser = await variant.engine.launch({
      headless: true,
      ...(variant.engine === chromium && process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
        ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE }
        : {}),
    });
    try {
      const context = await browser.newContext(variant.context);
      const page = await context.newPage();
      const errors = [];
      page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
      page.on("pageerror", (error) => errors.push(error.message));
      await page.route("https://www.googletagmanager.com/**", (route) => route.fulfill({ status: 200, contentType: "application/javascript", body: "" }));

      await page.goto(startUrl, { waitUntil: "networkidle" });
      assert.equal(await page.locator("main h1").textContent(), "From one focused hour to a full offsite.");
      assert.deepEqual(await page.locator("main h2").allTextContents(), ["Momentum Sessions", "Workshops", "Offsites", "AI activation", "Not sure which you need?"]);
      assert.equal(await page.locator("[data-help-slider]").count(), 2);
      assert.deepEqual(await page.locator("[data-help-slider]").evaluateAll((sliders) => sliders.map((slider) => slider.querySelectorAll("[data-slider-card]").length)), [9, 9]);
      assert.equal(await page.locator("[data-playbook-session-count]").textContent(), "29");
      assert.equal(await page.locator("[data-playbook-play-count]").textContent(), "40");
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${variant.name}: no page-level horizontal overflow`);

      for (const slider of await page.locator("[data-help-slider]").all()) {
        const track = slider.locator("[data-slider-track]");
        const next = slider.locator("[data-slider-next]");
        const previous = slider.locator("[data-slider-prev]");
        const count = slider.locator("[data-slider-count]");
        assert.equal(await count.textContent(), "01 / 09");
        assert.equal(await previous.isDisabled(), true);
        await next.click();
        await page.waitForFunction((trackElement) => trackElement.scrollLeft > 10, await track.elementHandle());
        await page.waitForTimeout(400);
        assert.equal(await count.textContent(), "02 / 09");
        assert.equal(await previous.isDisabled(), false);

        for (let expected = 3; expected <= 9; expected += 1) {
          await next.click();
          await page.waitForTimeout(400);
          assert.equal(await count.textContent(), `${String(expected).padStart(2, "0")} / 09`);
        }
        assert.equal(await count.textContent(), "09 / 09");
        assert.equal(await next.isDisabled(), true);
      }

      for (const [href, heading] of [
        ["#momentum-sessions", "#momentum-title"],
        ["#workshops", "#workshops-title"],
        ["#offsites", "#offsites-title"],
        ["#ai-activation", "#ai-activation-title"],
      ]) {
        const link = page.locator(`.help-booking-links a[href="${href}"]`);
        assert.equal(await link.count(), 1);
        await link.click();
        await page.waitForFunction((selector) => {
          const top = document.querySelector(selector)?.getBoundingClientRect().top;
          return typeof top === "number" && top >= 68 && top < 450;
        }, heading, { timeout: 3000 });
      }
      assert.deepEqual(errors, [], `${variant.name}: no console or page errors`);
      await context.close();
    } finally {
      await browser.close();
    }
  }
} finally {
  if (server) server.kill("SIGTERM");
}

console.log("Services desktop Chrome and iPhone-sized Safari WebKit acceptance passed.");
