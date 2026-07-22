/**
 * Visual QA capture: loads the app in headless Chrome, relays console
 * messages and page errors, waits for the scene to settle, screenshots.
 *
 * Usage: node scripts/qa-shot.mjs <url> <outfile.png> [waitMs]
 */
import puppeteer from "puppeteer-core";

const [url = "http://localhost:3007", outfile = ".qa/shot.png", waitMs = "9000"] =
  process.argv.slice(2);

const browser = await puppeteer.launch({
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: true,
  args: ["--window-size=1440,900", "--hide-scrollbars", "--enable-unsafe-swiftshader"],
  defaultViewport: { width: 1440, height: 900 },
});

const page = await browser.newPage();
page.on("console", (message) => {
  const type = message.type();
  if (type === "error" || type === "warning") console.log(`[console.${type}]`, message.text());
});
page.on("pageerror", (error) => console.log("[pageerror]", error.message));
page.on("requestfailed", (request) =>
  console.log("[requestfailed]", request.url(), request.failure()?.errorText),
);

await page.goto(url, { waitUntil: "networkidle2", timeout: 60_000 });
await new Promise((resolve) => setTimeout(resolve, Number(waitMs)));
await page.screenshot({ path: outfile });
console.log("saved", outfile);
await browser.close();
