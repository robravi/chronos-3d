/**
 * Interaction QA: flips options, verifies the URL mirrors the config,
 * exercises camera focus and the cart drawer. Screenshots each stage.
 */
import puppeteer from "puppeteer-core";

const base = process.argv[2] ?? "http://localhost:3007";
const outdir = process.argv[3] ?? "../.qa";

const browser = await puppeteer.launch({
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: true,
  args: ["--window-size=1440,900", "--enable-unsafe-swiftshader"],
  defaultViewport: { width: 1440, height: 900 },
});

const page = await browser.newPage();
page.on("pageerror", (error) => console.log("[pageerror]", error.message));
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

await page.goto(base, { waitUntil: "networkidle2", timeout: 60_000 });
await wait(8000);

// 1. Select Rose Gold + Alligator, verify URL mirror.
await page.click('button[aria-label^="Rose Gold"]');
await wait(700);
const pills = await page.$$("button");
for (const pill of pills) {
  const text = await pill.evaluate((el) => el.textContent);
  if (text?.startsWith("Alligator Leather")) {
    await pill.click();
    break;
  }
}
await wait(1200);
console.log("URL after selections:", await page.evaluate(() => window.location.search));
await page.screenshot({ path: `${outdir}/m5-goldselect.png` });

// 2. Camera focus: click the Dial section header.
const headers = await page.$$("button");
for (const header of headers) {
  const text = await header.evaluate((el) => el.textContent);
  if (text?.trim().startsWith("Dial")) {
    await header.click();
    break;
  }
}
await wait(2500);
await page.screenshot({ path: `${outdir}/m5-focus-dial.png` });

// 3. Cart drawer.
const buttons = await page.$$("button");
for (const button of buttons) {
  const text = await button.evaluate((el) => el.textContent);
  if (text?.trim() === "Add to Cart") {
    await button.click();
    break;
  }
}
await wait(1500);
await page.screenshot({ path: `${outdir}/m5-cart.png` });

console.log("done");
await browser.close();
