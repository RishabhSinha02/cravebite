import { chromium } from "playwright";
import sharp from "sharp";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage();
page.on("console", (m) => {
  if (m.type() === "error") console.error(m.text());
});
await page.goto("http://localhost:5173/?render");
await page.evaluate(async () => {
  window.c = document.createElement("canvas");
  window.art = await (await import("/src/scene.js")).createScene(c);
});
for (const [name, t] of Object.entries({
  hero: 0,
  golden: 0.15,
  inside: 0.44,
  crunch: 0.65,
  drizzle: 1,
})) {
  const src = await page.evaluate((t) => {
    art.render(t, 0, 1200);
    return c.toDataURL();
  }, t);
  for (const w of [540, 960])
    await sharp(Buffer.from(src.split(",")[1], "base64"))
      .resize(w)
      .webp({ quality: 90 })
      .toFile("public/" + name + (w === 540 ? "-sm" : "") + ".webp");
}
// Product views use the same geometry without the floating scene accents.
const { mkdir } = await import("node:fs/promises");
await mkdir("review/angles", { recursive: true });
const views = {
  Front: [-82, 0],
  Back: [-78, 180],
  Left: [-75, 90],
  Right: [-75, -90],
  Top: [0, 0],
  Underside: [-180, 0],
  "Front left": [-55, 34],
  "Front right": [-55, -34],
};
const tiles = [];
for (const [label, degrees] of Object.entries(views)) {
  const src = await page.evaluate((deg) => {
    art.render(
      0,
      0,
      1400,
      deg.map((x) => (x * Math.PI) / 180),
    );
    return c.toDataURL();
  }, degrees);
  const buf = Buffer.from(src.split(",")[1], "base64");
  const name = label.toLowerCase().replace(" ", "-");
  await sharp(buf).toFile("review/angles/" + name + ".png");
  const i = tiles.length / 2,
    left = (i % 4) * 480,
    top = Math.floor(i / 4) * 500;
  tiles.push({
    input: await sharp(buf).resize(480).png().toBuffer(),
    left,
    top,
  });
  tiles.push({
    input: Buffer.from(
      `<svg width="480" height="48"><text x="240" y="30" text-anchor="middle" font-family="Arial" font-size="25" font-weight="bold" fill="#442319">${label}</text></svg>`,
    ),
    left,
    top: top + 440,
  });
}
await sharp({
  create: { width: 1920, height: 1000, channels: 3, background: "#fff7e6" },
})
  .composite(tiles)
  .png()
  .toFile("review/waffle-angles.png");
await sharp("review/waffle-angles.png")
  .resize(960)
  .toFile("/private/tmp/waffle-check.png");
await browser.close();
