// Tileable crust map. RG encodes pore slopes, B stores toasted colour variation.
import sharp from "sharp";
let seed = 509;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const n = 768,
  count = n * n;
const heights = new Float32Array(count),
  tone = new Float32Array(count);
const idx = (x, y) => ((x + n) % n) + n * ((y + n) % n);
const mix = (a, b, f) => a + (b - a) * f;
for (const [cells, depth, color] of [
  [4, 0, 0.28],
  [9, 0.14, 0.31],
  [22, 0.24, 0.27],
  [60, 0.24, 0.25],
  [144, 0.36, 0.28],
  [320, 0.35, 0.21],
  [768, 0.23, 0.28],
]) {
  const values = Float32Array.from(
    { length: cells * cells },
    () => rand() - 0.5,
  );
  const at = (i, j) => values[(i % cells) + (j % cells) * cells];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const u = (x * cells) / n,
        v = (y * cells) / n,
        i = u | 0,
        j = v | 0;
      const value = mix(
        mix(at(i, j), at(i + 1, j), u - i),
        mix(at(i, j + 1), at(i + 1, j + 1), u - i),
        v - j,
      );
      heights[x + y * n] += depth * value;
      tone[x + y * n] += color * value;
    }
}
for (let i = 0; i < 17500; i++) {
  const x = rand() * n,
    y = rand() * n,
    r = 0.55 + rand() ** 5 * 4.6,
    s = r * (0.55 + 0.55 * rand()),
    strength = 0.15 + 0.85 * rand();
  for (let j = Math.floor(y - s * 1.4); j <= y + s * 1.4; j++)
    for (let k = Math.floor(x - r * 1.4); k <= x + r * 1.4; k++) {
      const d = ((k - x) / r) ** 2 + ((j - y) / s) ** 2,
        p = idx(k, j);
      heights[p] +=
        strength *
        (0.11 * Math.exp(-14 * (d - 0.78) ** 2) - 0.8 * Math.exp(-3 * d));
      tone[p] +=
        strength *
        (0.09 * Math.exp(-15 * (d - 0.84) ** 2) - 0.65 * Math.exp(-2.4 * d));
    }
}
const buf = new Uint8ClampedArray(count * 3);
for (let y = 0; y < n; y++)
  for (let x = 0; x < n; x++) {
    const k = idx(x, y);
    buf[k * 3] = 128 + 174 * (heights[idx(x - 1, y)] - heights[idx(x + 1, y)]);
    buf[k * 3 + 1] =
      128 + 174 * (heights[idx(x, y - 1)] - heights[idx(x, y + 1)]);
    buf[k * 3 + 2] = 139 + 215 * tone[k];
  }
await sharp(buf, { raw: { width: n, height: n, channels: 3 } })
  .png()
  .toFile("public/crust.png");
