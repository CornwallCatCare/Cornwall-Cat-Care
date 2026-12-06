#!/usr/bin/env node
// Brand check for Cornwall Cat Care. No dependencies: run `node scripts/brand-check.mjs`.
// Rules come from brand/tokens.json and are explained in BRAND.md.
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, relative, extname } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const brand = JSON.parse(readFileSync(join(root, "brand/tokens.json"), "utf8"));
const errors = [];
const fail = (file, msg) => errors.push(`${file}: ${msg}`);

// ---------- helpers ----------
const SKIP_DIRS = new Set([".git", "node_modules", ".vercel", "brand", "scripts", ".github", "supabase"]);
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { if (!SKIP_DIRS.has(name)) walk(p, out); }
    else if ([".css", ".html", ".js", ".mjs"].includes(extname(name))) out.push(p);
  }
  return out;
}
const lineOf = (text, idx) => text.slice(0, idx).split("\n").length;
const norm = (h) => {
  h = h.toLowerCase();
  if (h.length === 4) h = "#" + [...h.slice(1)].map((c) => c + c).join("");
  return h;
};
function lum(hex) {
  const h = norm(hex).slice(1);
  const c = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => m - n); return (y + 0.05) / (x + 0.05); };

// ---------- 1. styles.css tokens match brand/tokens.json ----------
const css = readFileSync(join(root, "styles.css"), "utf8");
const rootBlock = css.match(/:root\{[^}]*\}/);
if (!rootBlock) fail("styles.css", "no :root token block found");
const rootText = rootBlock ? rootBlock[0] : "";
const rootStart = rootBlock ? rootBlock.index : -1;
const rootEnd = rootStart + rootText.length;
const defined = Object.fromEntries([...rootText.matchAll(/--([\w-]+):([^;}]+)/g)].map((m) => [m[1], m[2].trim()]));

for (const [name, c] of Object.entries(brand.colours)) {
  const v = defined[name];
  if (!v) { fail("styles.css", `colour token --${name} (${c.label}) is missing from :root`); continue; }
  const want = norm(c.light) === norm(c.dark) ? [norm(c.light)] : [norm(c.light), norm(c.dark)];
  const got = v.startsWith("light-dark(") ? v.slice(11, -1).split(",").map((s) => norm(s.trim())) : [norm(v)];
  const gotPair = got.length === 1 ? [got[0], got[0]] : got;
  const wantPair = want.length === 1 ? [want[0], want[0]] : want;
  if (gotPair[0] !== wantPair[0] || gotPair[1] !== wantPair[1])
    fail("styles.css", `--${name} is ${v} but brand/tokens.json says light ${c.light}, dark ${c.dark}`);
}
for (const [name, v] of Object.entries(brand.radius)) {
  if (defined[name] !== v) fail("styles.css", `radius token --${name} should be ${v} (found ${defined[name] ?? "nothing"})`);
}
const known = new Set([...Object.keys(brand.colours), ...Object.keys(brand.radius)]);
for (const name of Object.keys(defined)) {
  if (!known.has(name)) fail("styles.css", `--${name} is defined in :root but not in brand/tokens.json; add it there (and to BRAND.md) first`);
}

// ---------- 2. contrast (WCAG AA) in light and dark ----------
for (const { fg, bg, min } of brand.contrast) {
  for (const mode of ["light", "dark"]) {
    const r = ratio(brand.colours[fg][mode], brand.colours[bg][mode]);
    if (r < min) fail("brand/tokens.json", `${fg} on ${bg} (${mode}) has contrast ${r.toFixed(2)}:1, needs ${min}:1`);
  }
}

// ---------- 3. scan site files ----------
const allowedHex = new Set(brand.allowedLiterals.hex.map(norm));
const allowedRgb = new Set(brand.allowedLiterals.rgb.map((s) => s.replace(/\s/g, "")));
const families = new Set([brand.fonts.display.family, brand.fonts.body.family].map((f) => f.toLowerCase()));
const fallbacks = new Set(brand.fonts.fallbacks.map((f) => f.toLowerCase()));
const allWeights = new Set([...brand.fonts.display.weights, ...brand.fonts.body.weights].map(String));
const weightsFor = {
  [brand.fonts.display.family.toLowerCase()]: new Set(brand.fonts.display.weights.map(String)),
  [brand.fonts.body.family.toLowerCase()]: new Set(brand.fonts.body.weights.map(String)),
};
const radiusOk = /^(0|var\(--(?:r|r-xs|r-sm|r-md|r-lg|r-round|r-pill)\))$/;

for (const file of walk(root)) {
  const rel = relative(root, file);
  const text = readFileSync(file, "utf8");
  const isCssLike = rel.endsWith(".css") || rel.endsWith(".html");
  const inRoot = (i) => rel === "styles.css" && i >= rootStart && i < rootEnd;

  // colours
  for (const m of text.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
    if (inRoot(m.index)) continue;
    const before = text.slice(Math.max(0, m.index - 12), m.index);
    if (/(href=["']|url\(|id=|["']\s*$)/.test(before) && !isCssLike) continue; // anchors in JS strings
    if (/href=["'][^"']*$/.test(before)) continue; // in-page links like href="#book"
    if (!/[0-9]/.test(m[0]) && !/^#[a-fA-F]{3}$|^#[a-fA-F]{6}$/.test(m[0])) continue;
    if (/^#[a-z]+$/i.test(m[0]) && !/^#(fff|ffffff|000|000000|[a-f]{3}|[a-f]{6})$/i.test(m[0])) continue;
    if (!allowedHex.has(norm(m[0]))) fail(`${rel}:${lineOf(text, m.index)}`, `raw colour ${m[0]}; use a var(--token) from BRAND.md`);
  }
  for (const m of text.matchAll(/rgba?\(([^)]*)\)/g)) {
    const rgb = m[1].split(",").slice(0, 3).join(",").replace(/\s/g, "");
    if (!allowedRgb.has(rgb)) fail(`${rel}:${lineOf(text, m.index)}`, `raw colour ${m[0]}; use a var(--token) or color-mix() from BRAND.md`);
  }
  for (const m of text.matchAll(/hsla?\([^)]*\)/g)) fail(`${rel}:${lineOf(text, m.index)}`, `raw colour ${m[0]}; use a var(--token)`);

  if (!isCssLike) continue;

  // fonts: any quoted family in a font / font-family declaration
  for (const m of text.matchAll(/font(?:-family)?\s*:\s*([^;}]+)/g)) {
    const decl = m[1];
    const loc = `${rel}:${lineOf(text, m.index)}`;
    if (/^(inherit|initial|unset)$/.test(decl.trim())) continue;
    const named = [...decl.matchAll(/"([^"]+)"|'([^']+)'/g)].map((x) => (x[1] || x[2]).toLowerCase());
    for (const f of named) if (!families.has(f)) fail(loc, `font "${f}" is not a brand font (Josefin Sans, Nunito Sans)`);
    const lastQuote = Math.max(decl.lastIndexOf('"'), decl.lastIndexOf("'"));
    const bare = lastQuote < 0 ? [] : decl.slice(lastQuote + 1).split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
    for (const f of bare) if (!fallbacks.has(f)) fail(loc, `fallback font "${f}" is not allowed (use system-ui, sans-serif)`);
    const w = decl.match(/^\s*(\d{3})\s/);
    if (w && named[0] && weightsFor[named[0]] && !weightsFor[named[0]].has(w[1]))
      fail(loc, `${named[0]} weight ${w[1]} is not a brand weight (${[...weightsFor[named[0]]].join(", ")})`);
  }
  for (const m of text.matchAll(/font-weight\s*:\s*(\w+)/g)) {
    if (!allWeights.has(m[1]) && m[1] !== "inherit")
      fail(`${rel}:${lineOf(text, m.index)}`, `font-weight ${m[1]} is not a brand weight (400, 600, 700, 800)`);
  }

  // radius
  for (const m of text.matchAll(/border-radius\s*:\s*([^;}]+)/g)) {
    if (inRoot(m.index)) continue;
    for (const part of m[1].trim().split(/\s+/)) {
      if (!radiusOk.test(part)) fail(`${rel}:${lineOf(text, m.index)}`, `border-radius ${m[1].trim()} is off the shape scale; use var(--r-xs|r-sm|r-md|r|r-lg|r-round|r-pill)`);
    }
  }

  // Google Fonts link loads exactly the brand families and weights
  if (rel.endsWith(".html")) {
    for (const m of text.matchAll(/fonts\.googleapis\.com\/css2\?([^"']+)/g)) {
      const fams = [...m[1].matchAll(/family=([^&:]+)(?::[^@]*@([^&]+))?/g)];
      for (const f of fams) {
        const fam = decodeURIComponent(f[1]).replace(/\+/g, " ");
        const key = fam.toLowerCase();
        if (!families.has(key)) { fail(rel, `Google Fonts loads "${fam}", which is not a brand font`); continue; }
        const loaded = new Set((f[2] || "").split(";").map((s) => s.split(",").pop()));
        for (const wt of weightsFor[key]) if (!loaded.has(wt)) fail(rel, `Google Fonts link does not load ${fam} ${wt}`);
      }
    }
    // brand name spelling in page text
    const visible = text.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ");
    for (const m of visible.matchAll(/cornwall[\s\-_]*cats?[\s\-_]*care/gi)) {
      const s = m[0];
      if (s === brand.brandName.exact) continue;
      if (s === s.toLowerCase() && !/\s/.test(s)) continue; // email / handle / URL
      fail(`${rel}:${lineOf(text, m.index)}`, `brand name written as "${s}"; write "${brand.brandName.exact}"`);
    }
  }
}

// ---------- 4. assets ----------
for (const a of brand.assets) if (!existsSync(join(root, a))) fail(a, "required brand asset is missing");

// ---------- report ----------
if (errors.length) {
  console.error(`Brand check failed with ${errors.length} problem(s). See BRAND.md.\n`);
  for (const e of errors) console.error("  ✗ " + e);
  process.exit(1);
}
console.log("✓ Brand check passed: colours, contrast, fonts, shapes, logo files and brand name all match BRAND.md.");
