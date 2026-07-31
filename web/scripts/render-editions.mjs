/**
 * Renders every edition in src/lib/editions.json to a portrait product still
 * via the atelier's studio mode (?studio=1 — bare stage, no overlays).
 *
 * Reduced-motion is emulated so the entrance animation and idle float are
 * skipped — every render is a deterministic, centered frame.
 *
 * Usage: node scripts/render-editions.mjs [baseUrl]   (dev server must be running)
 * Output: public/editions/<slug>.png (900×1200)
 */
import { mkdir, readFile } from "node:fs/promises";
import puppeteer from "puppeteer-core";

const base = process.argv[2] ?? "http://localhost:3007";
const editions = JSON.parse(await readFile(new URL("../src/lib/editions.json", import.meta.url)));

const URL_KEYS = {
  caseMaterial: "case",
  strapType: "strap",
  strapColor: "color",
  dialColor: "dial",
  markerStyle: "markers",
  bezelType: "bezel",
  zodiacSign: "zodiac",
};

await mkdir(new URL("../public/editions/", import.meta.url), { recursive: true });

const browser = await puppeteer.launch({
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: true,
  args: ["--window-size=900,1200", "--enable-unsafe-swiftshader"],
  defaultViewport: { width: 900, height: 1200 },
});

const page = await browser.newPage();
page.on("pageerror", (error) => console.log("[pageerror]", error.message));
await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);

for (const edition of editions) {
  const params = new URLSearchParams({ studio: "1" });
  for (const [key, short] of Object.entries(URL_KEYS)) params.set(short, edition.config[key]);

  await page.goto(`${base}/atelier?${params}`, { waitUntil: "networkidle2", timeout: 90_000 });
  await new Promise((resolve) => setTimeout(resolve, 6000));
  const outfile = new URL(`../public/editions/${edition.slug}.png`, import.meta.url);
  await page.screenshot({ path: outfile.pathname.replace(/^\/([A-Za-z]:)/, "$1") });
  console.log("rendered", edition.slug);
}

await browser.close();
console.log(`done — ${editions.length} editions`);
