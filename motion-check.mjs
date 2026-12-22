import { chromium } from "playwright";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  await page.goto("http://localhost:5173/");
  await page.waitForSelector("canvas");
  await page.waitForTimeout(800);
  console.log(
    await page.evaluate(async () => {
      const gl = document.querySelector("canvas").getContext("webgl2");
      const renderer = gl.getParameter(
        gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL,
      );
      const story = document.querySelector(".story").getBoundingClientRect();
      const tick = () =>
        new Promise((resolve) => requestAnimationFrame(resolve));
      let times = [];
      for (let i = 0; i <= 100; i++) {
        scrollTo({
          top: story.top + (story.height * i) / 100 - innerHeight / 2,
          behavior: "instant",
        });
        times.push(await tick());
      }
      const ms = times
        .slice(1)
        .map((t, i) => t - times[i])
        .sort((a, b) => a - b);
      return {
        renderer,
        median: ms[50],
        p95: ms[94],
        max: ms.at(-1),
        over50: ms.filter((n) => n > 50).length,
      };
    }),
  );
} finally {
  await browser.close();
}
