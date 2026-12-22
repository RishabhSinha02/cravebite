import { preview } from "vite";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import sharp from "sharp";
import data from "./src/data.json" with { type: "json" };
const server = await preview({ preview: { port: 4183 } });
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const errors = [];
async function open(options = {}) {
  const page = await browser.newPage(options);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.addInitScript(() => {
    window.metrics = { cls: 0 };
    new PerformanceObserver((list) => {
      for (const e of list.getEntries())
        if (!e.hadRecentInput) window.metrics.cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((list) => {
      window.metrics.lcp = list.getEntries().at(-1).startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
  });
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  return page;
}
async function capture(page, name) {
  await page.waitForTimeout(500);
  const shot = await page.screenshot({ path: "review/" + name + ".png" });
  await sharp(shot)
    .resize({ width: 720, withoutEnlargement: true })
    .png()
    .toFile("/private/tmp/" + name + ".png");
}
try {
  const page = await open({ viewport: { width: 1440, height: 900 } });
  await page.waitForSelector("canvas", { timeout: 6000 });
  await capture(page, "desktop");
  console.log(
    "Initial desktop lab sample",
    await page.evaluate(() => window.metrics),
  );
  for (let [name, t] of [
    ["inside", 0.42],
    ["drizzle", 0.96],
    ["reverse", 0.42],
  ]) {
    await page.evaluate((t) => {
      const r = document.querySelector(".story").getBoundingClientRect();
      scrollBy({
        top: r.top + ((t + 0.022) * r.height) / 1.1 - innerHeight / 2,
        behavior: "instant",
      });
    }, t);
    await capture(page, name);
  }
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  for (let [width, height] of [
    [320, 640],
    [360, 740],
    [390, 844],
    [430, 932],
    [768, 1024],
    [844, 390],
    [900, 720],
    [1024, 768],
    [1366, 768],
    [1440, 900],
    [1920, 1080],
    [2560, 1440],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(110);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    if (width === 390 || width === 768) await capture(page, "hero" + width);
  }
  assert.deepEqual(
    await page
      .locator(".shops a")
      .evaluateAll((nodes) => nodes.map((n) => n.href)),
    data.outlets.map((o) => o[1]),
  );
  await page.evaluate(() =>
    document
      .querySelector("canvas")
      .getContext("webgl2")
      .getExtension("WEBGL_lose_context")
      .loseContext(),
  );
  await page.waitForSelector("canvas", { state: "detached", timeout: 3000 });
  await page.locator("#motion").click();
  await page.locator("#filters button").last().press("Enter");
  assert.equal(await page.locator(".item:visible").count(), 6);
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.locator(".item:visible").count(), 6);
  await page.locator("#toggle").click();
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("nav").isVisible(), false);
  await page.locator("#filters button").first().click();
  assert.equal(await page.locator(".item:visible").count(), 20);
  const basic = await open({
    javaScriptEnabled: false,
    viewport: { width: 320, height: 680 },
  });
  assert.equal(await basic.locator(".item:visible").count(), 20);
  assert.equal(await basic.locator(".shops a").count(), 5);
  const mobile = await open({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  await mobile.waitForSelector("canvas");
  const originalCanvas = await mobile.locator("canvas").elementHandle();
  await mobile.locator(".burst").tap();
  await mobile.waitForTimeout(1200);
  assert.equal(
    await mobile
      .locator(".scene-copy > div")
      .nth(1)
      .evaluate((el) => getComputedStyle(el).opacity),
    "1",
  );
  for (const id of [
    "golden",
    "inside",
    "crunch",
    "drizzle",
    "crunch",
    "inside",
  ]) {
    await mobile.evaluate(
      (id) =>
        document.getElementById(id).scrollIntoView({ behavior: "instant" }),
      id,
    );
    await mobile.waitForTimeout(450);
    assert.equal(
      await originalCanvas.evaluate(
        (el) => el === document.querySelector("#stage canvas"),
      ),
      true,
    );
    assert.equal(await mobile.locator(".story img:visible").count(), 0);
    const box = await mobile.locator("#stage").boundingBox();
    assert.ok(box.y >= 0 && box.y + box.height <= 845, JSON.stringify(box));
  }
  for (let id of ["inside", "drizzle", "menu", "locations"]) {
    await mobile.evaluate(
      (id) =>
        document
          .querySelector("#" + id)
          .scrollIntoView({ behavior: "instant" }),
      id,
    );
    await capture(mobile, "phone-" + id);
    if (id === "inside") {
      await mobile.setViewportSize({ width: 844, height: 390 });
      await mobile.waitForTimeout(180);
      await mobile.setViewportSize({ width: 390, height: 844 });
    }
  }
  await mobile.locator("#filters button").last().tap();
  assert.equal(await mobile.locator(".item:visible").count(), 6);
  const reduced = await open({
    reducedMotion: "reduce",
    viewport: { width: 320, height: 640 },
  });
  assert.equal(await reduced.locator("canvas").count(), 0);
  await reduced.evaluate(
    () => (document.documentElement.style.fontSize = "200%"),
  );
  await reduced.waitForTimeout(200);
  console.log(
    "200% overflow",
    await reduced.evaluate(() =>
      [
        ...document.querySelectorAll(
          "header,nav,.actions,.item,.shops a,footer,h1,h2",
        ),
      ]
        .filter((e) => e.scrollWidth > e.clientWidth + 2)
        .map((e) => e.tagName),
    ),
  );
  const fallback = await browser.newPage({
    viewport: { width: 360, height: 740 },
  });
  await fallback.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await fallback.goto(url + "#locations");
  await fallback.waitForTimeout(500);
  assert.equal(await fallback.locator("canvas").count(), 0);
  assert.equal(await fallback.locator(".shops a:visible").count(), 5);
  await fallback.locator('a[href="#menu"]').last().click();
  await fallback.locator("#filters button").nth(2).click();
  assert.equal(await fallback.locator(".item:visible").count(), 5);
  console.log(errors);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.httpServer.close();
}
