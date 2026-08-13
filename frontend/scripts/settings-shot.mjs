import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto("http://localhost:5173/login", { waitUntil: "load" });
await page.fill('input[id="email"]', "demo@flowboard.app");
await page.fill('input[id="password"]', "demo1234");
await page.click('button[type="submit"]');
await page.waitForURL("**/dashboard", { timeout: 10000 });
await page.goto("http://localhost:5173/settings", { waitUntil: "load" });
await page.waitForTimeout(800);
await page.screenshot({ path: process.argv[2] });

// also open workspace switcher dropdown
await page.goto("http://localhost:5173/dashboard", { waitUntil: "load" });
await page.waitForTimeout(600);
await page.click("text=Product Development");
await page.waitForTimeout(300);
await page.screenshot({ path: process.argv[3] });
await browser.close();
