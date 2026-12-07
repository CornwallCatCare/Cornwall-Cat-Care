#!/usr/bin/env node
// Builds brand/Cornwall-Cat-Care-Brand-Guidelines.pdf from brand/tokens.json.
// Needs Playwright with Chromium: `npx playwright install chromium` once, then
// `node brand/build-pdf.mjs`. Rebuild whenever tokens.json or BRAND.md changes.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const here = new URL(".", import.meta.url).pathname;
const root = join(here, "..");
const t = JSON.parse(readFileSync(join(here, "tokens.json"), "utf8"));
const C = Object.fromEntries(Object.entries(t.colours).map(([k, v]) => [k, v.light]));
const img = (f) => `data:image/webp;base64,${readFileSync(join(root, "img", f)).toString("base64")}`;

function lum(hex) {
  let h = hex.slice(1); if (h.length === 3) h = [...h].map((c) => c + c).join("");
  const c = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => m - n); return (y + 0.05) / (x + 0.05); };
const textOn = (bg) => (ratio("#2b2f2a", bg) >= ratio("#ffffff", bg) ? "#2b2f2a" : "#ffffff");

const core = ["bg", "paper", "ink", "muted", "sage", "deep", "green", "pink", "blush"];
const support = ["line", "grey", "ok", "danger", "on-deep", "on-green", "on-pink", "logo-ground"];
const swatch = (k, big) => {
  const c = t.colours[k];
  return `<div class="sw ${big ? "big" : ""}">
    <div class="chip" style="background:${c.light};color:${textOn(c.light)}"><b>${c.label}</b><span>${c.light}</span></div>
    <div class="chip dark" style="background:${c.dark};color:${textOn(c.dark)}"><span>Dark ${c.dark}</span></div>
    <code>--${k}</code><p>${c.use}</p></div>`;
};
const pairs = t.contrast.map(({ fg, bg }) => {
  const r = ratio(C[fg], C[bg]); const rd = ratio(t.colours[fg].dark, t.colours[bg].dark);
  return `<div class="pair" style="background:${C[bg]};color:${C[fg]}"><b>Aa</b><span>${t.colours[fg].label} on ${t.colours[bg].label}</span><em>${r.toFixed(1)} : 1 · dark ${rd.toFixed(1)} : 1</em></div>`;
}).join("");
const radii = Object.entries(t.radius).map(([k, v]) =>
  `<div class="rad"><div style="border-radius:${v}"></div><code>--${k}</code><span>${v}</span></div>`).join("");

const page = (n, title, body, cls = "") => `<section class="page ${cls}"><header><span>Cornwall Cat Care · Brand guidelines</span><span>${n}</span></header><h2>${title}</h2>${body}</section>`;

const html = `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@400;600;700&family=Nunito+Sans:opsz,wght@6..12,400;6..12,600;6..12,700;6..12,800&display=block" rel="stylesheet">
<style>
@page{size:A4;margin:0}
*{box-sizing:border-box}
body{margin:0;font:10.5pt/1.55 "Nunito Sans",sans-serif;color:${C.ink};-webkit-print-color-adjust:exact;print-color-adjust:exact}
h1,h2,h3{font-family:"Josefin Sans",sans-serif;color:${C.deep};line-height:1.1;margin:0 0 .5em}
h2{font-size:28pt;font-weight:700;margin-bottom:16px}
h3{font-size:14pt;font-weight:600;margin:18px 0 6px}
p{margin:0 0 8px}
code{font:600 8.5pt ui-monospace,Menlo,monospace;color:${C.muted}}
.page{width:210mm;height:297mm;padding:18mm 18mm 16mm;background:${C.bg};page-break-after:always;position:relative;overflow:hidden}
.page header{display:flex;justify-content:space-between;font:600 8pt "Josefin Sans",sans-serif;letter-spacing:.12em;text-transform:uppercase;color:${C.sage};border-bottom:1px solid ${C.line};padding-bottom:8px;margin-bottom:22px}
.cover{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:${C["logo-ground"]}}
.cover img{width:120mm}
.cover h1{font-size:34pt;margin-top:10mm}
.cover p{color:${C.muted};font-size:12pt}
.cover .band{position:absolute;left:0;right:0;bottom:0;height:22mm;display:flex}
.cover .band i{flex:1}
.lead{font-size:12.5pt;color:${C.muted};max-width:150mm}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.card{background:${C.paper};border:1px solid ${C.line};border-radius:18px;padding:14px 16px}
.card.do{border-top:6px solid ${C.green}} .card.dont{border-top:6px solid ${C.danger}}
ul{margin:4px 0 0;padding-left:18px} li{margin:2px 0}
table{width:100%;border-collapse:collapse;font-size:9.5pt}
th,td{text-align:left;padding:6px 8px;border-bottom:1px solid ${C.line};vertical-align:top}
th{font-weight:800;color:${C.deep}}
.pal{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.pal.four{grid-template-columns:repeat(4,1fr)}
.sw .chip{height:22mm;border-radius:12px 12px 0 0;padding:8px 10px;display:flex;flex-direction:column;justify-content:space-between;border:1px solid ${C.line};border-bottom:0}
.sw .chip b{font:700 11pt "Josefin Sans",sans-serif}
.sw .chip span{font:600 8.5pt ui-monospace,monospace}
.sw .chip.dark{height:auto;border-radius:0 0 12px 12px;padding:4px 10px;border:1px solid ${C.line};border-top:0}
.sw code{display:block;margin-top:4px}
.sw p{font-size:8.5pt;color:${C.muted};margin:2px 0 0;line-height:1.35}
.pal.four .sw .chip{height:16mm}
.prop{display:flex;height:12mm;border-radius:999px;overflow:hidden;margin:6px 0 4px;border:1px solid ${C.line}}
.pairs{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.pair{border-radius:12px;padding:8px 10px;border:1px solid ${C.line};font-size:8pt;display:flex;flex-direction:column}
.pair b{font:700 18pt "Josefin Sans",sans-serif}.pair em{font-style:normal;opacity:.9}
.spec{background:${C.paper};border-radius:18px;padding:16px 18px;border:1px solid ${C.line};margin-bottom:12px}
.spec .big{font-size:40pt;line-height:1;margin:6px 0}
.weights span{display:inline-block;margin-right:14px;font-size:15pt}
.rads{display:grid;grid-template-columns:repeat(7,1fr);gap:8px;text-align:center}
.rad div{height:20mm;background:${C.green};margin-bottom:4px}
.rad span{display:block;font-size:8pt;color:${C.muted}}
.btns{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:8px 0}
.btn{display:inline-flex;align-items:center;min-height:11mm;padding:0 18px;border-radius:999px;border:2px solid ${C.deep};background:${C.deep};color:#fff;font:700 10.5pt "Nunito Sans",sans-serif}
.btn.ghost{background:transparent;color:${C.deep}}
.pill{display:inline-block;background:${C.paper};border:1px solid ${C.line};border-radius:999px;padding:4px 12px;font-weight:600}
.pill.pk{background:${C.pink};color:${C["on-pink"]};border-color:${C.pink};font-weight:800;font-size:8.5pt}
.trait{display:inline-block;background:${C.blush};border-radius:999px;padding:3px 12px;font-weight:600;font-size:9pt}
.round{width:34mm;height:34mm;border-radius:50%;object-fit:cover;object-position:50% 22%;border:8px solid ${C.blush}}
.photos{display:flex;gap:14px;align-items:center}
.photos img.sq{height:44mm;width:auto;border-radius:18px;background:#fff}
.quote{background:${C.deep};color:#fff;border-radius:18px;padding:16px 20px;font:600 13pt "Josefin Sans",sans-serif;margin:10px 0}
.logos{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:12px;align-items:stretch;margin-bottom:14px}
.logos div{border-radius:18px;display:grid;place-items:center;padding:10px}
.logos img{max-height:52mm}
.tile{background:${C["logo-ground"]};border-radius:12px;padding:6px}
.foot{position:absolute;bottom:12mm;left:18mm;right:18mm;font-size:8pt;color:${C.muted};border-top:1px solid ${C.line};padding-top:6px}
</style></head><body>

<section class="page cover">
  <img src="${img("logo.webp")}" alt="">
  <h1>Brand guidelines</h1>
  <p>Colour, type, shape, photography and voice<br>Version 1.0 · December 2026</p>
  <div class="band">${core.slice(3).concat(["blush"]).map((k) => `<i style="background:${C[k]}"></i>`).join("")}</div>
</section>

${page(2, "Who we are", `
<p class="lead">Cornwall Cat Care is a small, local cat-sitting service run by Allana from St Newlyn East, visiting cats in their own homes around Newquay. The brand should feel like the business: <b>one trusted cat lover, not a company.</b></p>
<div class="quote">The price card and Facebook posts brought to life: cream paper, sage ink, an illustrated pair of cats and real photos of Allana with the cats she cares for.</div>
<table><tr><th>We are</th><th>We are not</th></tr>
<tr><td>Warm and personal</td><td>Corporate or salesy</td></tr>
<tr><td>Calm and reassuring</td><td>Cutesy or childish</td></tr>
<tr><td>Clear and honest about prices</td><td>Vague, pushy or full of small print</td></tr>
<tr><td>Local and Cornish</td><td>Generic "pet services"</td></tr></table>
<h3>Our name</h3>
<div class="cols"><div class="card do"><b>Write it like this</b><ul><li><b>Cornwall Cat Care</b>: three words, each capitalised</li><li>Capitals only inside the logo lettering</li><li>Handles stay lower case: @cornwallcatcare</li><li>Allana by first name; her cats are <b>Zeus</b> (black and white) and <b>Loki</b> (black)</li></ul></div>
<div class="card dont"><b>Never</b><ul><li>Cornwall Catcare</li><li>Cornwall Cat-Care</li><li>CCC, or Cornish Cat Care</li><li>CORNWALL CAT CARE in running text</li></ul></div></div>
`)}

${page(3, "Logo", `
<div class="logos">
  <div style="background:${C["logo-ground"]};border:1px solid ${C.line}"><img src="${img("logo.webp")}" alt=""></div>
  <div style="background:${C.green}"><img class="tile" src="${img("logo.webp")}" style="width:38mm" alt=""></div>
  <div style="background:${C.deep}"><img class="tile" src="${img("cats-mark.webp")}" style="width:30mm" alt=""></div>
</div>
<table><tr><th>File</th><th>Use</th></tr>
<tr><td><code>img/logo.webp</code></td><td>Full logo: Zeus and Loki over the wordmark. Prices banner, footer, flyers, social profile images. At least 120px wide.</td></tr>
<tr><td><code>img/cats-mark.webp</code></td><td>Cats only. Favicon, site header, anything under 120px wide. At least 32px wide.</td></tr></table>
<div class="cols" style="margin-top:14px">
<div class="card do"><b>Do</b><ul><li>Place it on Logo Ground cream ${C["logo-ground"]}</li><li>On coloured panels or dark mode, sit it on a cream tile with rounded corners and at least 6px padding</li><li>Keep clear space equal to the height of the paw print</li></ul></div>
<div class="card dont"><b>Don't</b><ul><li>Recolour, stretch, rotate, outline or add shadows</li><li>Retype the lettering in a web font or split the cats from the wordmark</li><li>Put it straight onto photos, Meadow Green, Deep Green or Blush Pink</li></ul></div></div>
`)}

${page(4, "Colour", `
<p>Every colour comes from this palette. In code, always use the CSS variable, never the hex value. Each swatch shows the light theme above and the dark theme below.</p>
<div class="pal">${core.map((k) => swatch(k)).join("")}</div>
<h3>Proportions</h3>
<div class="prop"><i style="flex:60;background:${C.bg}"></i><i style="flex:25;background:${C.deep}"></i><i style="flex:10;background:${C.blush}"></i><i style="flex:5;background:${C.pink}"></i></div>
<p style="font-size:9pt;color:${C.muted}">About 60% Cream and Paper, 25% Sage and Deep Green, 10% Petal, 5% Blush Pink. Pink is a spark, never a background for long text.</p>
`)}

${page(5, "Support colours and contrast", `
<div class="pal four">${support.map((k) => swatch(k)).join("")}</div>
<h3>Approved text pairs</h3>
<p style="font-size:9pt">All text meets WCAG AA (4.5 : 1) in both themes. The repository's brand check recalculates every pair below and fails if one drops under 4.5 : 1. Any new pairing must be added to <code>brand/tokens.json</code>.</p>
<div class="pairs">${pairs}</div>
`)}

${page(6, "Typography", `
<div class="spec"><code>DISPLAY · HEADINGS, PRICES, NAMES</code>
<div class="big" style="font-family:'Josefin Sans';font-weight:700;color:${C.deep}">Josefin Sans</div>
<div class="weights" style="font-family:'Josefin Sans'"><span style="font-weight:400">Regular 400</span><span style="font-weight:600">SemiBold 600</span><span style="font-weight:700">Bold 700</span></div>
<p style="margin-top:6px;color:${C.muted}">Echoes the geometric capitals of the logo.</p></div>
<div class="spec"><code>BODY · TEXT, BUTTONS, LABELS, FORMS</code>
<div class="big" style="font-family:'Nunito Sans';font-weight:800;color:${C.ink}">Nunito Sans</div>
<div class="weights"><span style="font-weight:400">Regular 400</span><span style="font-weight:600">SemiBold 600</span><span style="font-weight:700">Bold 700</span><span style="font-weight:800">ExtraBold 800</span></div></div>
<table><tr><th>Element</th><th>Font</th><th>Size</th><th>Weight</th></tr>
<tr><td>H1</td><td>Josefin Sans</td><td>34 to 56px</td><td>700</td></tr>
<tr><td>H2</td><td>Josefin Sans</td><td>28 to 38px</td><td>700</td></tr>
<tr><td>H3</td><td>Josefin Sans</td><td>21px</td><td>600</td></tr>
<tr><td>Price figures</td><td>Josefin Sans</td><td>24px (56px in the quote panel)</td><td>700</td></tr>
<tr><td>Lead text</td><td>Nunito Sans</td><td>19px</td><td>400</td></tr>
<tr><td>Body</td><td>Nunito Sans</td><td>17px, line height 1.6</td><td>400</td></tr>
<tr><td>Buttons, labels</td><td>Nunito Sans</td><td>15 to 16px</td><td>700</td></tr>
<tr><td>Small print</td><td>Nunito Sans</td><td>13 to 14px</td><td>400 to 600</td></tr></table>
<p style="margin-top:10px">Sentence case headings, never all caps in text. Left-align body text, keep lines under about 70 characters, and never go below 16px for body text on a phone. No other typefaces or weights.</p>
`)}

${page(7, "Shapes", `
<p class="lead">Soft and rounded, like the hand-drawn cats. No sharp corners on anything you can see or tap.</p>
<div class="rads">${radii}</div>
<table style="margin-top:10px"><tr><th>Token</th><th>Use</th></tr>
<tr><td><code>--r-xs</code> 4px</td><td>Tiny legend swatches</td></tr>
<tr><td><code>--r-sm</code> 8px</td><td>Small images, compact calendar days</td></tr>
<tr><td><code>--r-md</code> 12px</td><td>Inputs, chips, notes, small cards, calendar days</td></tr>
<tr><td><code>--r</code> 18px</td><td>Cards, panels, forms, photos (default)</td></tr>
<tr><td><code>--r-lg</code> 22px</td><td>Logo tiles on banners</td></tr>
<tr><td><code>--r-round</code> 50%</td><td>Portraits, round icon buttons</td></tr>
<tr><td><code>--r-pill</code> 999px</td><td>Buttons, tabs, trust badges, status pills</td></tr></table>
<h3>Signature elements</h3>
<div class="btns"><span class="btn">Book a visit</span><span class="btn ghost">Prices from £15</span><span class="pill"><span style="color:${C.green}">✓</span> Fully insured</span><span class="pill pk">new</span><span class="trait"><span style="color:${C.pink}">♥</span> Loves a fuss</span></div>
<ul><li><b>Pill buttons</b>: Deep Green fill for the main action, outline for secondary. At least 48px tall (44px in admin tools).</li>
<li><b>Ticks and hearts</b>: ✓ in Meadow Green for reassurance, ♥ in Blush Pink for cat traits. The logo's paw print may be a small divider.</li>
<li><b>Soft shadows</b>: Deep Green at 45 to 50% opacity, heavily blurred, offset downward. No hard or grey shadows.</li>
<li><b>Borders</b>: 1 to 1.5px in Line. Separate sections by alternating Cream, Paper and Petal backgrounds, not rules.</li>
<li><b>Page banners</b>: one per page. Meadow Green (Prices), Blush Pink (About), Deep Green (Book), Sage (Allana's bookings).</li></ul>
`)}

${page(8, "Photography and voice", `
<div class="photos"><img class="round" src="${img("allana.webp")}" alt=""><img class="sq" src="${img("zeus.webp")}" alt=""><img class="sq" src="${img("loki.webp")}" alt=""></div>
<ul style="margin-top:10px"><li>Real photos of Allana and the cats she cares for, with the owner's permission. No stock photos.</li>
<li>Warm, natural light; relaxed cats at home. No harsh flash or cluttered backgrounds.</li>
<li>Portraits of people in a circle with a thick Petal or Cream ring, face in the upper third.</li>
<li>The only illustrations are the logo cats, Zeus and Loki. No clip art.</li>
<li>Web images as .webp, under 60KB where possible, always with meaningful alt text.</li></ul>
<h3>How we write</h3>
<p>Write the way Allana would talk to a neighbour about their cat.</p>
<table><tr><th>Warm</th><td>"your cat's own home", "so you can relax"</td></tr>
<tr><th>Plain</th><td>Short sentences, everyday words. "Visit", not "service provision".</td></tr>
<tr><th>Honest</th><td>Full prices and what's included; say what isn't, e.g. travel beyond 6 miles at 55p a mile.</td></tr>
<tr><th>Reassuring</th><td>Mention insurance, photo updates and the free meet and greet where it helps.</td></tr>
<tr><th>Personal</th><td>"I" for Allana, "you" and "your cat" for the reader; the cat's name once known.</td></tr>
<tr><th>Style</th><td>British English (colour, enquiry). £15 not £15.00. One exclamation mark per page at most. No ALL CAPS or jargon.</td></tr></table>
<div class="quote">"I'll pop in to feed, fuss and play with your cat, and send you a photo every visit."</div>
`)}

${page(9, "Accessibility and checking", `
<ul><li>AA contrast (4.5 : 1) in light and dark themes, checked automatically.</li>
<li>Visible focus ring: 3px Blush Pink outline, 3px offset.</li>
<li>Tap targets at least 44px.</li>
<li>Respect reduced motion and the visitor's light or dark setting.</li>
<li>Never use colour alone for meaning: calendar days also say Free, Limited or Full.</li></ul>
<h3>How the rules are enforced</h3>
<p>The guidelines live in the website repository as <code>BRAND.md</code>, with exact values in <code>brand/tokens.json</code>. An automated brand check runs on every pull request and every change to the live site. It fails when:</p>
<ul><li>the colour, radius or font values in <code>styles.css</code> differ from <code>brand/tokens.json</code></li>
<li>a raw colour, an off-brand font or weight, or an off-scale corner radius appears anywhere in the site</li>
<li>any approved text pair drops below 4.5 : 1 contrast, in either theme</li>
<li>the name is written as anything other than "Cornwall Cat Care"</li>
<li>the logo files are missing</li></ul>
<h3>Before you publish anything</h3>
<div class="card"><ul><li>Run <code>node scripts/brand-check.mjs</code></li><li>Look at the change in light and dark mode, on a phone and a desktop</li><li>Tick the brand checklist in the pull request</li><li>Changing the brand itself? Update tokens.json, styles.css, BRAND.md and this PDF together, and say why</li></ul></div>
<div class="foot">Cornwall Cat Care · St Newlyn East, Cornwall · hello@cornwallcatcare.co.uk · @cornwallcatcare</div>
`)}
</body></html>`;

const out = join(here, "Cornwall-Cat-Care-Brand-Guidelines.pdf");
const browser = await chromium.launch();
const pg = await browser.newPage();
await pg.setContent(html, { waitUntil: "networkidle" });
await pg.evaluate(() => document.fonts.ready);
await pg.pdf({ path: out, format: "A4", printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
if (process.argv.includes("--html")) writeFileSync(join(here, "guidelines-preview.html"), html);
await browser.close();
console.log("Wrote " + out);
