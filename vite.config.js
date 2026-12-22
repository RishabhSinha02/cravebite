import { defineConfig } from "vite";
import data from "./src/data.json" with { type: "json" };
const { menu, outlets } = data;
const cats = [...new Set(menu.map((m) => m[0]))];
const notes = {
  "Kiki Cookies Stick Waffle":
    "Cookie filling with a crunchy Oreo crumb finish.",
  "Milky Way Sandwich":
    "Milk chocolate and caramel between crisp waffle layers.",
  "Biscoff Brownie": "Dark chocolate with Biscoff spread and biscuit crunch.",
};
const beats = [
  ["golden", "Golden edges", "A close look at the crisp, toasted ridges."],
  [
    "inside",
    "Inside the bite",
    "Two warm waffles pull apart. The chocolate holds on.",
  ],
  ["crunch", "Cookie crunch", "A little extra crunch between the layers."],
  [
    "drizzle",
    "Follow the drizzle",
    "One last ribbon of chocolate, right to the edge.",
  ],
];
const poster = (name) =>
  `<img width="960" height="960" alt="" ${name === "hero" ? 'fetchpriority="high"' : 'loading="lazy"'} src="/${name}.webp" srcset="/${name}-sm.webp 540w, /${name}.webp 960w" sizes="(max-width: 760px) 100vw, 55vw">`;
const parts = {
  hero: poster("hero"),
  story: beats
    .map(
      ([id, name, copy], i) =>
        `<article id="${id}"><div><small>0${i + 1} / 04</small><h2>${name}</h2><p>${copy}</p></div><div class="frame">${poster(id)}</div></article>`,
    )
    .join(""),
  filters: ["All", ...cats]
    .map((c, i) => `<button aria-pressed="${!i}">${c}</button>`)
    .join(""),
  products: cats
    .map(
      (c) =>
        `<section><h3>${c}</h3>${menu
          .filter((m) => m[0] === c)
          .map(
            ([, name, price]) =>
              `<div class="item"><div>${name}${notes[name] ? `<p>${notes[name]}</p>` : ""}</div><b>${price}</b></div>`,
          )
          .join("")}</section>`,
    )
    .join(""),
  shops: outlets
    .map(
      ([name, url], i) =>
        `<a href="${url}" aria-label="Get directions to Crave Bite Waffle in ${name}"><small>0${i + 1}</small><strong>${name}</strong><span>Get directions</span><svg><use href="#arrow"/></svg></a>`,
    )
    .join(""),
  strip: Array(4)
    .fill(cats.map((c) => `<span>${c}</span>✳`).join(""))
    .join(""),
};
export default defineConfig({
  plugins: [
    {
      name: "waffle-html",
      transformIndexHtml: {
        order: "pre",
        handler: (html) =>
          html.replace(/<!--(\w+)-->/g, (_, key) => parts[key]),
      },
    },
  ],
});
