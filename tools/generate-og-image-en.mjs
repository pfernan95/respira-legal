/**
 * Builds src/og-image-en.png, the share card for /en/ and the English legal
 * pages (base.njk picks it for lang "en"). It is what X, iMessage, WhatsApp
 * and LinkedIn show under a link to respiraapp.fit/en.
 *
 * The previous card said "in eight countries" (the app covers 35) and showed
 * no app. This one shows two real screens from the app, captured on a device
 * in Austin on 1 Dec 2026 (respira-app docs/store/screenshots/raw/en-US,
 * downscaled into tools/og-en/), and only claims what the app does:
 * daily levels, a 5-day forecast, 35 countries, free on iPhone.
 *
 * Run: node tools/generate-og-image-en.mjs
 * Needs Playwright's Chromium (PLAYWRIGHT_CHROMIUM overrides the binary).
 * Text is set in the site's own fonts (src/assets/fonts).
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const W = 1200;
const H = 630;

const dataUri = (file, type) =>
  `data:${type};base64,${fs.readFileSync(path.join(ROOT, file)).toString("base64")}`;

const fraunces = dataUri("src/assets/fonts/fraunces-latin-wght-normal.woff2", "font/woff2");
const plex = dataUri("src/assets/fonts/ibm-plex-sans-latin-wght-normal.woff2", "font/woff2");
const icon = dataUri("tools/brand-icon.png", "image/png");
const home = dataUri("tools/og-en/austin-home.png", "image/png");
const map = dataUri("tools/og-en/austin-map.jpg", "image/jpeg");

const html = `<!doctype html>
<html><head><meta charset="utf-8"><style>
@font-face { font-family: "Fraunces"; src: url(${fraunces}) format("woff2"); font-weight: 100 900; }
@font-face { font-family: "IBM Plex Sans"; src: url(${plex}) format("woff2"); font-weight: 100 700; }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: ${W}px; height: ${H}px; overflow: hidden; }
body {
  position: relative;
  background: linear-gradient(135deg, #7C9A82 0%, #5A7A60 100%);
  font-family: "IBM Plex Sans", sans-serif;
  color: #FAF8F5;
}
.glow { position: absolute; border-radius: 50%; background: #FFFFFF; }
.g1 { width: 520px; height: 520px; right: -120px; top: -180px; opacity: 0.06; }
.g2 { width: 300px; height: 300px; left: -150px; bottom: -150px; opacity: 0.05; }
.text { position: absolute; left: 72px; top: 64px; width: 600px; }
.brand { display: flex; align-items: center; gap: 18px; }
.brand img { width: 72px; height: 72px; border-radius: 17px; }
.brand span { font-weight: 600; font-size: 40px; letter-spacing: -0.2px; }
h1 {
  margin-top: 64px;
  font-family: "Fraunces", serif; font-weight: 600;
  font-size: 80px; line-height: 1.02; letter-spacing: -1.2px; color: #FFFFFF;
}
h1 em { font-style: normal; color: #F5E6C8; }
p { margin-top: 30px; font-size: 30px; line-height: 1.38; opacity: 0.95; }
.phone {
  position: absolute; width: 268px; height: 560px;
  border-radius: 46px; background: #161816; padding: 11px;
  box-shadow: 0 24px 60px rgba(20, 35, 24, 0.45);
}
.phone .screen {
  width: 100%; height: 100%; border-radius: 36px; overflow: hidden;
  background: #F7F5F0 top center / 100% auto no-repeat;
}
.p1 { left: 676px; top: 92px; transform: rotate(-4deg); z-index: 2; }
.p2 { left: 900px; top: 52px; transform: rotate(5deg); z-index: 1; }
</style></head>
<body>
  <div class="glow g1"></div><div class="glow g2"></div>
  <div class="text">
    <div class="brand"><img src="${icon}" alt=""><span>Respira</span></div>
    <h1>Today's pollen,<br><em>for your city</em></h1>
    <p>Daily levels and a 5-day forecast<br>in 35 countries. Free on iPhone.</p>
  </div>
  <div class="phone p2"><div class="screen" style="background-image:url(${map})"></div></div>
  <div class="phone p1"><div class="screen" style="background-image:url(${home})"></div></div>
</body></html>`;

const executablePath = process.env.PLAYWRIGHT_CHROMIUM || undefined;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
const out = path.join(ROOT, "src/og-image-en.png");
await page.screenshot({ path: out, clip: { x: 0, y: 0, width: W, height: H } });
await browser.close();
console.log(`src/og-image-en.png (${W}×${H}, ${Math.round(fs.statSync(out).size / 1024)} KB)`);
