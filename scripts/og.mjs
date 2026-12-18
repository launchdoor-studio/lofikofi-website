// Renders public/og.png, the share image, from the site's own hero: the live island at 1200x630.
// With the site running (npm run dev), from apps/marketing: node scripts/og.mjs [url]
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright-core");
const url = process.argv[2] ?? "http://localhost:5180/";
const out = fileURLToPath(new URL("../public/og.png", import.meta.url));

const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(url);
await page.waitForSelector("canvas.shown");
await page.waitForTimeout(2500);
await page.screenshot({ path: out });
await browser.close();
console.log("wrote", out);
