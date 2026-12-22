const $ = (s) => document.querySelector(s);
const root = document.documentElement,
  toggle = $("#toggle"),
  nav = $("nav"),
  motion = $("#motion"),
  filters = $("#filters");
const small = matchMedia("(max-width: 899px)"),
  desktop = matchMedia("(min-width: 900px) and (min-height: 680px)");
const system = matchMedia("(prefers-reduced-motion: reduce)");
const frames = [...document.querySelectorAll(".frame")],
  stage = $("#stage"),
  story = $(".story"),
  trail = $("#trail");
// Keep real anchor targets in flow. Compact layouts show their copy in
// one fixed space above the same sticky scene used on wide screens.
const captions = document.createElement("div");
captions.className = "scene-copy";
captions.setAttribute("aria-hidden", "true");
const labels = [...story.querySelectorAll("article > div:first-child")].map(
  (el) => {
    const text = el.cloneNode(true);
    captions.append(text);
    return text;
  },
);
stage.append(captions);
const canvas = document.createElement("canvas");
canvas.setAttribute("aria-hidden", "true");
const clamp = (x) => Math.max(0, Math.min(1, x));
root.classList.add("enhanced");
toggle.hidden = filters.hidden = motion.hidden = false;
function menu(open) {
  nav.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
}
toggle.onclick = () => {
  const open = !nav.classList.contains("open");
  menu(open);
  if (open) nav.querySelector("a").focus();
};
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    menu(false);
    toggle.focus();
  }
});
document.addEventListener("click", (e) => {
  if (!toggle.contains(e.target)) menu(false);
});
small.onchange = () => menu(false);
filters.onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  for (let button of filters.children)
    button.setAttribute("aria-pressed", String(button === b));
  for (let section of $("#products").children) {
    section.hidden =
      b !== filters.firstElementChild &&
      section.querySelector("h3").textContent !== b.textContent;
    if (!section.hidden && !reduced)
      section.animate([{ opacity: 0.2 }, { opacity: 1 }], 180);
  }
  measure();
};
let reduced,
  scene,
  loading = false,
  request = 0,
  tilt = 0,
  goal = 0,
  viewport = innerHeight,
  pixels = 0,
  previous = "",
  heroBottom = 0,
  start,
  length,
  trailStart,
  trailLength;
function schedule() {
  if (!request) request = requestAnimationFrame(draw);
}
function measure() {
  const rect = story.getBoundingClientRect();
  start = rect.top + scrollY;
  length = rect.height;
  heroBottom = frames[0].getBoundingClientRect().bottom + scrollY;
  viewport = document.documentElement.clientHeight;
  const maxWidth = Math.max(frames[0].clientWidth, stage.clientWidth);
  if (scene && !desktop.matches) {
    stage.style.setProperty("--copy-height", captions.offsetHeight + "px");
  }
  pixels = Math.max(
    1,
    Math.round(
      Math.min(
        small.matches ? 760 : 1250,
        maxWidth * Math.min(1.5, devicePixelRatio),
      ),
    ),
  );
  const menuTop = $("#menu").getBoundingClientRect().top + scrollY;
  const pin = $(".map").getBoundingClientRect();
  const width = document.documentElement.clientWidth;
  const endX = pin.left + pin.width / 2;
  const finalBox = scene
    ? stage.getBoundingClientRect()
    : frames[4].getBoundingClientRect();
  const startX = finalBox.left + finalBox.width * 0.79;
  const bend = Math.max(50, finalBox.height * 0.255 + width * 0.03);
  trailStart = menuTop - bend;
  const path = $("#trail path");
  const height = pin.top + scrollY - trailStart + 8;
  const margin = endX * 0.68;
  $("#trail svg").setAttribute("viewBox", "0 0 " + width + " " + height);
  path.setAttribute(
    "d",
    `M${startX} 0 C${startX + 15} ${bend} ${margin} ${bend * 0.44} ${margin} ${bend + 45} S${margin * 2} ${height * 0.44} ${margin} ${height * 0.61} S${margin} ${height - 36} ${endX} ${height}`,
  );
  trailLength = height;
  trail.style.top =
    trailStart - $("main").getBoundingClientRect().top - scrollY + "px";
  trail.style.height = trailLength + "px";
  previous = "";
  schedule();
}
function clear() {
  canvas.parentElement?.classList.remove("live");
  canvas.remove();
  lastTarget = null;
  previous = "";
}
// One continuous timeline drives both desktop and compact layouts.
const chapterEdges = [0.235, 0.465, 0.755];
function showCaption(pose) {
  labels.forEach((label, index) => {
    const entry =
      index === 0 ? 1 : clamp((pose - chapterEdges[index - 1]) / 0.024);
    const exit =
      index === labels.length - 1
        ? 1
        : clamp((chapterEdges[index] - pose) / 0.024);
    const visibility = Math.min(entry, exit);
    label.style.opacity = visibility;
    label.style.transform = "translateY(" + (exit - entry) * 9 + "px)";
  });
}
let current = 0,
  lastTarget,
  clock = 0,
  lastTrail = -1;

const stroke = $("#trail path");
function draw(time) {
  request = 0;
  if (document.hidden) return;
  const y = scrollY + viewport * 0.5;
  root.classList.toggle("scrolled", scrollY > 30);
  const progress = reduced
    ? 1
    : clamp((y + viewport * 0.4 - trailStart) / trailLength);
  if (progress !== lastTrail) {
    stroke.style.strokeDashoffset = 1 - progress;
    lastTrail = progress;
  }
  if (!scene || reduced) return;
  const inStory =
    y >= start - viewport * 0.52 && y <= start + length + viewport * 0.52;
  if (!inStory && scrollY > heroBottom) return;
  const target = inStory ? stage : frames[0];
  const desired = inStory ? clamp(((y - start) / length) * 1.12 - 0.025) : 0;
  const changed = target !== lastTarget;
  const dt = Math.min(50, Math.max(1, time - clock));
  clock = time;
  const approach = (from, to, tau) =>
    changed || Math.abs(from - to) < 0.00009
      ? to
      : from + (to - from) * -Math.expm1(-dt / tau);
  current = approach(current, desired, 65);
  const aim = target === frames[0] ? goal : 0;
  tilt = approach(tilt, aim, 94);
  if (current !== desired || tilt !== aim) schedule();
  if (changed) {
    clear();
    target.append(canvas);
    lastTarget = target;
  }
  // Keep the drawing buffer stable through scroll and pointer events.
  const pose = current;
  const key = [pixels, pose, tilt].join();
  if (previous === key) return;
  if (inStory && !desktop.matches) showCaption(pose);
  try {
    scene.render(pose, tilt, pixels);
  } catch (error) {
    console.warn("Using stills", error);
    fallback();
    return;
  }
  target.classList.add("live");
  previous = key;
}
// Keep the visible section anchored when switching between stills and WebGL.
function switchLayout(active) {
  const anchor = [
    ...document.querySelectorAll("article,#menu,#locations,footer"),
  ].find((node) => {
    const r = node.getBoundingClientRect();
    return r.top < innerHeight * 0.52 && r.bottom > innerHeight * 0.52;
  });
  const before = anchor?.getBoundingClientRect().top;
  root.classList.toggle("animated", active);
  if (anchor)
    scrollBy({
      top: anchor.getBoundingClientRect().top - before,
      behavior: "instant",
    });
}
function fallback() {
  clear();
  switchLayout(false);
  scene?.dispose();
  scene = null;
  measure();
}
async function activate() {
  if (
    reduced ||
    loading ||
    scene ||
    navigator.connection?.saveData ||
    location.search.includes("render")
  )
    return;
  loading = true;
  try {
    if (!canvas.getContext("webgl2", { alpha: true, antialias: true })) return;
    const mod = await import("./scene.js");
    if (reduced) return;
    const ready = await mod.createScene(canvas);
    if (reduced) {
      ready.dispose();
      return;
    }
    scene = ready;
    // Compile every material before the first frame, including the pour.
    scene.render(0.97, 0, pixels);
    scene.render(0.53, 0, pixels);
    switchLayout(true);
    measure();
  } catch (error) {
    fallback();
    console.warn("Using waffle stills", error);
  } finally {
    loading = false;
  }
}
canvas.addEventListener("webglcontextlost", (e) => {
  e.preventDefault();
  fallback();
});
canvas.addEventListener("webglcontextrestored", activate);
function preferences(value) {
  reduced = value;
  root.classList.toggle("still", value);
  motion.setAttribute("aria-pressed", String(value));
  motion.title = value ? "Enable motion" : "Reduce motion";
  if (value) fallback();
  else if (document.readyState === "complete") activate();
}
motion.onclick = () => {
  preferences(!reduced);
  try {
    localStorage.setItem("still", String(reduced));
  } catch {}
};
system.onchange = (e) => preferences(e.matches);
let setting;
try {
  setting = localStorage.getItem("still");
} catch {}
preferences(setting == null ? system.matches : setting === "true");
addEventListener("load", activate);
document.fonts.ready.then(measure);
new ResizeObserver(measure).observe($("main"));
let measuredWidth = document.documentElement.clientWidth;
addEventListener("resize", () => {
  const w = document.documentElement.clientWidth;
  if (
    w === measuredWidth &&
    small.matches &&
    matchMedia("(pointer: coarse)").matches
  )
    return;
  measuredWidth = w;
  measure();
});
desktop.addEventListener("change", measure);
addEventListener("scroll", schedule, { passive: true });
document.addEventListener("visibilitychange", schedule);
$(".hero").addEventListener("pointermove", (e) => {
  if (e.pointerType === "mouse") {
    goal = (e.clientX / innerWidth - 0.5) * 0.14;
    schedule();
  }
});
$(".hero").addEventListener("pointerleave", () => {
  goal = 0;
  schedule();
});
measure();
