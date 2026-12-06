// Veil website: hero globe, scroll reveals, transport race, showcase, downloads.
import { Globe, COLOS } from "./globe.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(pointer: fine)").matches;

// ---------------------------------------------------------------------------
// Release info (kept in sync by hand for the current release; the GitHub API
// refreshes version and sizes when a newer release is published).
// ---------------------------------------------------------------------------
const REPO = "froodyofficial-maker/Veil";
const REL = {
  version: "1.7.0",
  files: {
    x64: { name: "Veil.exe", size: 38786560, sha: "e4f995cd1ea10b9e57c4dc386bd9835fbfeb2438c38264954ef04276967bd7a1" },
    arm64: { name: "Veil-ARM64.exe", size: 35462144, sha: "f30ba3df09f40d34786f5833107a205621f2d945e03abcccae926f83289b257c" },
  },
};
const dlURL = (name) => `https://github.com/${REPO}/releases/latest/download/${name}`;
const mb = (n) => (n / 1048576).toFixed(1) + " MB";

// ---------------------------------------------------------------------------
// Nav, progress, menu
// ---------------------------------------------------------------------------
const nav = $("#nav");
const prog = $(".progress");
let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle("scrolled", y > 12);
    prog.style.setProperty("--p", h > 0 ? (y / h).toFixed(4) : 0);
    tiltWindow();
  });
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();

const menuBtn = $("#menu-btn");
menuBtn.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open);
});
$$("#nav-links a").forEach((a) => a.addEventListener("click", () => { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }));

// ---------------------------------------------------------------------------
// Reveal on scroll + count-ups
// ---------------------------------------------------------------------------
const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    e.target.classList.add("in");
    io.unobserve(e.target);
    $$("[data-count]", e.target).forEach(countUp);
  }
}, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
$$(".rv, .rv-scale").forEach((el) => io.observe(el));

function countUp(el) {
  const to = +el.dataset.count;
  if (reduced || to <= 2) { el.textContent = to; return; }
  const t0 = performance.now(), dur = 1400;
  const step = (now) => {
    const k = Math.min(1, (now - t0) / dur);
    el.textContent = Math.round(to * (1 - Math.pow(1 - k, 4)));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------------------------------------------------------------------------
// Card spotlight + magnetic buttons
// ---------------------------------------------------------------------------
if (finePointer) {
  document.addEventListener("pointermove", (e) => {
    const c = e.target.closest?.(".card");
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty("--mx", `${e.clientX - r.left}px`);
    c.style.setProperty("--my", `${e.clientY - r.top}px`);
  }, { passive: true });
  if (!reduced) {
    $$(".magnetic").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) / r.width, y = (e.clientY - r.top - r.height / 2) / r.height;
        b.style.transform = `translate(${x * 8}px, ${y * 8}px)`;
      });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
  }
}

// ---------------------------------------------------------------------------
// Hero globe: the app's own 3D Earth, connecting → connected
// ---------------------------------------------------------------------------
const MODES = {
  off:        { spin: 0.18, focus: 0, scan: 0, arcs: 0, orbit: 0.4, glow: 0.25, dot: 0.7, pal: "gray" },
  connecting: { spin: 1.3, focus: 0, scan: 1, arcs: 0, orbit: 1, glow: 0.75, dot: 1, pal: "brand" },
  on:         { spin: 0.1, focus: 1, scan: 0, arcs: 1, orbit: 1, glow: 1, dot: 1, pal: "brand" },
};
const KEYS = ["spin", "focus", "scan", "arcs", "orbit", "glow", "dot"];
const stage = $("#stage"), canvas = $("#globe");
const g = canvas.getContext("2d");
const globe = new Globe();
const m = { ...MODES.off, wGray: 1, wBrand: 0, wRed: 0 };
let mode = "off", size = 0, raf = 0, last = 0, visible = true;

function nearestColo(home) {
  const D = Math.PI / 180;
  let best = null, bd = Infinity;
  for (const [code, [lat, lon]] of Object.entries(COLOS)) {
    const d = Math.acos(Math.min(1, Math.sin(home.lat * D) * Math.sin(lat * D) + Math.cos(home.lat * D) * Math.cos(lat * D) * Math.cos((home.lon - lon) * D)));
    // The exit is the closest edge, but pick one a little away so the arc is visible.
    if (d > 0.18 && d < bd) { bd = d; best = { code, lat, lon }; }
  }
  return best || { code: "FRA", lat: 50.03, lon: 8.57 };
}
const exit = nearestColo(globe.home);

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  size = canvas.clientWidth;
  canvas.width = Math.round(size * dpr);
  canvas.height = Math.round(size * dpr);
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (reduced) frame(performance.now(), 10);
}
new ResizeObserver(resize).observe(canvas);

function frame(now, dt) {
  const t = MODES[mode];
  const k = Math.min(1, dt * 2.2), wk = Math.min(1, dt * 2.5);
  for (const key of KEYS) m[key] += (t[key] - m[key]) * k;
  m.wGray += ((t.pal === "gray" ? 1 : 0) - m.wGray) * wk;
  m.wBrand += ((t.pal === "brand" ? 1 : 0) - m.wBrand) * wk;
  g.clearRect(0, 0, size, size);
  globe.draw(g, size / 2, size / 2, size * 0.355, now, dt, m);
}
function tick(now) {
  raf = 0;
  if (!visible || document.hidden) return;
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  frame(now, dt);
  raf = requestAnimationFrame(tick);
}
function start() { if (!raf && !reduced) { last = performance.now(); raf = requestAnimationFrame(tick); } }
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }, { threshold: 0 }).observe(stage);
document.addEventListener("visibilitychange", () => { if (!document.hidden) start(); });

// Simulated traffic so the comets flow along the arc.
setInterval(() => globe.setActivity(mode === "on" ? 2e5 + Math.random() * 3e6 : 0), 900);

function swapText(el, text) {
  if (el.textContent === text) return;
  el.classList.add("out");
  setTimeout(() => { el.textContent = text; el.classList.remove("out"); }, 220);
}

let seq = 0;
function setMode(next) {
  mode = next;
  stage.classList.toggle("on", next === "on");
  stage.classList.toggle("off", next === "off");
  stage.classList.toggle("busy", next === "connecting");
  const dot = $("#f-dot");
  dot.className = "dot" + (next === "on" ? " good" : next === "connecting" ? " busy" : "");
  swapText($("#f-status"), next === "on" ? "Protected · WARP verified ✓" : next === "connecting" ? "Connecting…" : "Not connected");
  swapText($("#f-route"), next === "on" ? `You → ${exit.code}` : "You → nearest edge");
  swapText($("#f-proto"), next === "connecting" ? "Racing HTTP/3 + HTTP/2" : "MASQUE · HTTP/3");
  globe.setExit(next === "on" ? exit : null);
  $("#power").setAttribute("aria-label", next === "on" ? "Disconnect (demo)" : "Connect (demo)");
  if (reduced) frame(performance.now(), 10);
  else start();
}
function connectDemo() {
  const my = ++seq;
  setMode("connecting");
  setTimeout(() => { if (seq === my) setMode("on"); }, 1700);
}
$("#power").addEventListener("click", () => {
  if (mode === "off") connectDemo();
  else { seq++; setMode("off"); }
});
setMode("off");
setTimeout(() => { if (mode === "off") connectDemo(); }, reduced ? 0 : 900);

// Subtle parallax on the hero stage.
if (finePointer && !reduced) {
  const hero = $(".hero");
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    stage.style.transform = `translate3d(${x * -14}px, ${y * -10}px, 0)`;
    $$(".float", stage).forEach((f, i) => { f.style.translate = `${x * (10 + i * 8)}px ${y * (8 + i * 6)}px`; });
  });
  hero.addEventListener("pointerleave", () => { stage.style.transform = ""; $$(".float", stage).forEach((f) => { f.style.translate = ""; }); });
  stage.style.transition = "transform 0.8s var(--out), opacity 1s var(--out)";
}

// ---------------------------------------------------------------------------
// Transport race (illustrates Veil's Auto logic)
// ---------------------------------------------------------------------------
const race = $("#race");
const seg = $(".seg", race), glider = $(".glider", seg);
const segBtns = $$("button", seg);
let net = "open", raceRun = 0, raceSeen = false;

function placeGlider() {
  const b = segBtns.find((x) => x.getAttribute("aria-pressed") === "true");
  glider.style.width = b.offsetWidth + "px";
  glider.style.transform = `translateX(${b.offsetLeft - 4}px)`;
  glider.style.left = "4px";
}
segBtns.forEach((b) => b.addEventListener("click", () => {
  segBtns.forEach((x) => x.setAttribute("aria-pressed", x === b));
  net = b.dataset.net;
  placeGlider();
  runRace();
}));
document.fonts?.ready.then(placeGlider);
placeGlider();
addEventListener("resize", placeGlider);

// Timeline in seconds on a 0–2 s axis. Values are illustrative, matching Veil's rules:
// both start at 0; HTTP/3 wins if it verifies; if HTTP/2 verifies first, HTTP/3
// gets 250 ms grace; HTTP/3 is never waited for beyond 2 s.
const SCEN = {
  open: { h3: 0.42, h2: 0.6, winner: "h3" },
  blocked: { h3: null, h2: 0.55, winner: "h2" },
};
function runRace() {
  const my = ++raceRun;
  const s = SCEN[net];
  const fH3 = $("#f-h3"), fH2 = $("#f-h2"), fG = $("#f-grace");
  const stH3 = $("#st-h3"), stH2 = $("#st-h2"), res = $("#race-result");
  [fH3, fH2, fG].forEach((f) => { f.style.transition = "none"; f.style.width = "0"; f.style.left = "0"; f.className = f.className.replace(/ ?(dead|dim)/g, ""); });
  stH3.textContent = stH2.textContent = "connecting…";
  stH3.className = stH2.className = "lane-st";
  res.innerHTML = "Racing both transports…";
  const scale = reduced ? 0 : 1600; // ms of animation per second of timeline
  const pct = (t) => Math.min(100, (t / 2) * 100) + "%";
  const anim = (el, t, ms) => { el.style.transition = `width ${ms}ms linear`; el.style.width = pct(t); };
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (my !== raceRun) return;
    if (s.winner === "h3") {
      anim(fH3, s.h3, s.h3 * scale);
      anim(fH2, s.h3, s.h3 * scale);
      setTimeout(() => {
        if (my !== raceRun) return;
        stH3.textContent = "✓ verified · wins"; stH3.classList.add("win");
        stH2.textContent = "closed"; stH2.classList.add("lose"); fH2.classList.add("dim");
        res.innerHTML = `Connected over <b>HTTP/3</b> in about <b>${Math.round(s.h3 * 1000)} ms</b>. The HTTP/2 attempt is closed.`;
      }, s.h3 * scale);
    } else {
      const grace = 0.25;
      fH3.classList.add("dead");
      anim(fH3, s.h2 + grace, (s.h2 + grace) * scale);
      anim(fH2, s.h2, s.h2 * scale);
      setTimeout(() => {
        if (my !== raceRun) return;
        stH2.textContent = "✓ verified first"; stH2.classList.add("win");
        stH3.textContent = "no answer…"; stH3.classList.add("fail");
        fG.style.left = pct(s.h2); fG.style.transition = `width ${grace * scale}ms linear`; fG.style.width = pct(grace);
        res.innerHTML = `HTTP/2 is ready. HTTP/3 gets a <b>250 ms</b> grace window…`;
      }, s.h2 * scale);
      setTimeout(() => {
        if (my !== raceRun) return;
        stH3.textContent = "cancelled";
        res.innerHTML = `Connected over <b>HTTP/2</b> in about <b>${Math.round((s.h2 + grace) * 1000)} ms</b>, without waiting out the 2 s HTTP/3 timeout.`;
      }, (s.h2 + grace) * scale);
    }
  }));
}
new IntersectionObserver(([e]) => {
  if (e.isIntersecting && !raceSeen) { raceSeen = true; setTimeout(runRace, 350); }
}, { threshold: 0.4 }).observe(race);

// ---------------------------------------------------------------------------
// Showcase tabs: crossfade, auto-advance, tilt-in on scroll
// ---------------------------------------------------------------------------
const CAPTIONS = [
  "Connected, with the route to the nearest Cloudflare edge drawn live on the globe.",
  "Full Tunnel: every app, including games and voice chat, with DNS leak protection on.",
  "Connecting: HTTP/3 and HTTP/2 race in parallel, and the first to verify wins.",
  "Settings: essentials by default, with details one switch away.",
  "Your own server: deploy VLESS + REALITY to a cloud VM over SSH, step by step.",
];
const tabs = $$("#tabs .tab"), shots = $$("#window .shots img"), tabWrap = $("#tabs");
const DUR = 6000;
let shot = 0, shotTimer = 0, tourVisible = false;
tabWrap.style.setProperty("--dur", DUR + "ms");
function show(i, user) {
  shot = i;
  tabs.forEach((t, j) => {
    t.setAttribute("aria-selected", j === i);
    const bar = $(".bar", t); bar.style.animation = "none"; void bar.offsetWidth; bar.style.animation = "";
  });
  shots.forEach((s, j) => s.classList.toggle("on", j === i));
  swapText($("#caption"), CAPTIONS[i]);
  clearTimeout(shotTimer);
  if (user) { tabWrap.classList.add("paused"); return; }
  if (tourVisible && !reduced) shotTimer = setTimeout(() => show((shot + 1) % shots.length), DUR);
}
tabs.forEach((t, i) => t.addEventListener("click", () => show(i, true)));
new IntersectionObserver(([e]) => {
  tourVisible = e.isIntersecting;
  if (tourVisible && !tabWrap.classList.contains("paused")) show(shot);
  else clearTimeout(shotTimer);
}, { threshold: 0.35 }).observe($("#window"));

const win = $("#window");
function tiltWindow() {
  if (reduced || !win) return;
  const r = win.getBoundingClientRect();
  const k = Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight * 0.75)));
  win.style.setProperty("--tilt", ((1 - k) * 14).toFixed(2) + "deg");
  win.style.setProperty("--sc", (0.94 + k * 0.06).toFixed(4));
}

// ---------------------------------------------------------------------------
// FAQ: smooth open/close
// ---------------------------------------------------------------------------
$$(".qa").forEach((d) => {
  const sum = $("summary", d), ans = $(".ans", d);
  sum.addEventListener("click", (e) => {
    if (reduced) return;
    e.preventDefault();
    if (d.dataset.anim) return;
    d.dataset.anim = "1";
    if (!d.open) {
      d.open = true;
      const h = ans.scrollHeight;
      ans.animate([{ height: "0px", opacity: 0 }, { height: h + "px", opacity: 1 }], { duration: 420, easing: "cubic-bezier(0.16, 1, 0.3, 1)" })
        .onfinish = () => delete d.dataset.anim;
    } else {
      const h = ans.scrollHeight;
      ans.animate([{ height: h + "px", opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 320, easing: "cubic-bezier(0.4, 0, 0.2, 1)" })
        .onfinish = () => { d.open = false; delete d.dataset.anim; };
    }
  });
});

// ---------------------------------------------------------------------------
// Downloads: recommend the right build, copy checksums, fresh release info
// ---------------------------------------------------------------------------
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove("show"), 2200);
}

function applyRelease() {
  $$("[data-ver]").forEach((el) => (el.textContent = REL.version));
  for (const [arch, f] of Object.entries(REL.files)) {
    $$(`[data-size="${arch}"]`).forEach((el) => (el.textContent = `· ${mb(f.size)}`));
    $$(`[data-sha="${arch}"]`).forEach((el) => (el.textContent = f.sha || "see SHA256SUMS.txt"));
    $$(`[data-file="${arch}"]`).forEach((el) => (el.href = dlURL(f.name)));
  }
}

let arch = "x64";
function recommend(a, detected = false) {
  arch = a;
  $$(".dl-card").forEach((c) => {
    const rec = c.dataset.arch === a;
    c.classList.toggle("rec", rec);
    $(".rec-tag", c).textContent = detected ? "Your PC" : "Recommended";
    $(".btn", c).classList.toggle("primary", rec);
  });
  const f = REL.files[a];
  $$("[data-dl]").forEach((el) => {
    el.href = dlURL(f.name);
    const meta = $("[data-dl-meta]", el);
    if (meta) meta.textContent = `· ${mb(f.size)}`;
  });
  const isWin = /Windows/i.test(navigator.userAgent) || navigator.userAgentData?.platform === "Windows";
  if (!isWin) $$("[data-dl-label]").forEach((el) => { if (el.closest("#hero-dl")) el.textContent = "Download for Windows"; });
}
applyRelease();
recommend("x64");
// Chromium can tell us the CPU architecture; everything else gets x64 (the right answer for most PCs).
navigator.userAgentData?.getHighEntropyValues?.(["architecture", "bitness"]).then((v) => {
  if (/Windows/i.test(navigator.userAgentData?.platform || "")) recommend(v.architecture === "arm" ? "arm64" : "x64", true);
}).catch(() => {});

$$("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
  const sha = REL.files[b.dataset.copy].sha;
  try {
    await navigator.clipboard.writeText(sha);
    b.textContent = "Copied"; b.classList.add("done");
    setTimeout(() => { b.textContent = "Copy"; b.classList.remove("done"); }, 1600);
  } catch { toast(sha); }
}));

// Downloading starts in place; let people know where it went.
$$("a[href*='/releases/'][href$='.exe']").forEach((a) => a.addEventListener("click", () => {
  toast("Downloading Veil… open it once on a home network or hotspot to activate.");
}));

// Newer release published since this page was written? Show its version and sizes.
fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: "application/vnd.github+json" } })
  .then((r) => (r.ok ? r.json() : null))
  .then((rel) => {
    if (!rel?.tag_name) return;
    const v = rel.tag_name.replace(/^v/, "");
    if (v === REL.version) return;
    REL.version = v;
    for (const f of Object.values(REL.files)) {
      const a = rel.assets?.find((x) => x.name === f.name);
      if (a) f.size = a.size;
      f.sha = a?.digest?.startsWith("sha256:") ? a.digest.slice(7) : "";
    }
    applyRelease();
    recommend(arch);
  })
  .catch(() => {});
