import puppeteer from "puppeteer-core";

const browser = await puppeteer.launch({
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: true,
  args: ["--window-size=1440,900", "--enable-unsafe-swiftshader"],
  defaultViewport: { width: 1440, height: 900 },
});
const page = await browser.newPage();
page.on("pageerror", (e) => console.log("[pageerror]", e.message));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

await page.goto("http://localhost:3007", { waitUntil: "networkidle2", timeout: 60_000 });
await wait(8000);

const clickByText = async (prefix) => {
  const clicked = await page.evaluate((p) => {
    const buttons = [...document.querySelectorAll("button")];
    const target = buttons.find((b) => b.textContent?.trim().startsWith(p));
    if (target) target.click();
    return Boolean(target);
  }, prefix);
  console.log(`click "${prefix}":`, clicked);
};

await clickByText("Alligator Leather");
for (let i = 0; i < 5; i++) {
  await wait(400);
  console.log(`t+${(i + 1) * 400}ms:`, await page.evaluate(() => window.location.search));
}
await browser.close();
