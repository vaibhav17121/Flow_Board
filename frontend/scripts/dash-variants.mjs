import { chromium } from "playwright";

async function shot(opts, outPath) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: opts.viewport });
  if (opts.dark) await page.addInitScript(() => localStorage.setItem("flowboard-theme", "dark"));
  await page.goto("http://localhost:5173/login", { waitUntil: "load" });
  await page.fill('input[id="email"]', "demo@flowboard.app");
  await page.fill('input[id="password"]', "demo1234");
  await page.click('button[type="submit"]');
  await page.waitForURL("**/dashboard", { timeout: 10000 });
  await page.waitForTimeout(2200);
  await page.screenshot({ path: outPath, fullPage: !!opts.fullPage });
  await browser.close();
}

const SCRATCH = process.argv[2];
await shot({ viewport: { width: 1440, height: 1000 }, dark: true }, `${SCRATCH}/dashboard-dark.png`);
await shot({ viewport: { width: 390, height: 844 }, fullPage: true }, `${SCRATCH}/dashboard-mobile.png`);
console.log("done");
