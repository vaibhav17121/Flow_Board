import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("console", (msg) => console.log("[console]", msg.type(), msg.text()));
page.on("pageerror", (err) => console.log("[pageerror]", String(err)));
page.on("requestfinished", async (req) => {
  if (req.url().includes("/cards/") && req.method() === "PATCH") {
    const res = await req.response();
    console.log("[PATCH cards]", res.status(), req.url());
  }
});

await page.goto("http://localhost:5173/login", { waitUntil: "load" });
await page.fill('input[id="email"]', "demo@flowboard.app");
await page.fill('input[id="password"]', "demo1234");
await page.click('button[type="submit"]');
await page.waitForURL("**/dashboard", { timeout: 10000 });

await page.goto("http://localhost:5173/boards", { waitUntil: "load" });
await page.click("text=Website Redesign");
await page.waitForURL("**/boards/*", { timeout: 5000 });
await page.waitForSelector("text=Backlog", { timeout: 5000 });

const src = page.locator("div[role='button']", { hasText: "Audit current site analytics" }).first();
const srcBox = await src.boundingBox();
const dest = page.locator("text=To Do").first();
const destBox = await dest.boundingBox();
console.log("srcBox", srcBox, "destBox", destBox);

await page.mouse.move(srcBox.x + srcBox.width / 2, srcBox.y + srcBox.height / 2);
await page.mouse.down();
await page.waitForTimeout(100);
await page.mouse.move(srcBox.x + 40, srcBox.y - 20, { steps: 10 });
await page.waitForTimeout(100);
await page.mouse.move(destBox.x + 40, destBox.y + 100, { steps: 15 });
await page.waitForTimeout(200);
await page.mouse.up();
await page.waitForTimeout(1200);

console.log("--- after drag ---");
const html = await page.content();
const idx = html.indexOf("Audit current site analytics");
console.log(html.slice(Math.max(0, idx - 1500), idx + 100));

await browser.close();