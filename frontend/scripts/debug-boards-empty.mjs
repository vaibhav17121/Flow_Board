import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("pageerror", (err) => console.log("[pageerror]", String(err)));

const stamp = Date.now();
const email = `journey_${stamp}@example.com`;

await page.goto("http://localhost:5173/register", { waitUntil: "load" });
await page.fill('input[id="name"]', "Journey Tester");
await page.fill('input[id="email"]', email);
await page.fill('input[id="password"]', "journeypass123");
await page.click('button[type="submit"]');
await page.waitForURL("**/dashboard", { timeout: 10000 });

const wsNameInput = page.locator("#ws-name");
await page.click("text=Create your first workspace").catch(() => {});
await page.waitForTimeout(300);
if (await wsNameInput.count()) {
  await wsNameInput.fill("Journey Workspace");
  await page.click("button:has-text('Create workspace')");
  await page.waitForTimeout(1000);
}

await page.goto("http://localhost:5173/boards", { waitUntil: "load" });
await page.waitForTimeout(800);
console.log(await page.locator("body").innerText());
await browser.close();