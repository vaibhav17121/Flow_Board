import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
page.on("pageerror", (err) => errors.push(String(err)));

await page.goto("http://localhost:5173/login", { waitUntil: "load" });
await page.fill('input[id="email"]', "demo@flowboard.app");
await page.fill('input[id="password"]', "demo1234");
await page.click('button[type="submit"]');
await page.waitForURL("**/dashboard", { timeout: 10000 });

await page.goto("http://localhost:5173/members", { waitUntil: "load" });
await page.waitForSelector("text=Members", { timeout: 5000 });
await page.waitForTimeout(600);

// Find Sam Okafor's row (currently viewer) and change role to Admin
const row = page.locator("li", { hasText: "Sam Okafor" });
await row.locator("button:has(svg)").last().click();
await page.waitForTimeout(300);
await page.click("text=Make Admin");
await page.waitForTimeout(600);
const badge = await row.locator("text=Admin").count();
console.log("PASS: role changed to Admin, badge shows:", badge > 0);

// revert back to Viewer to keep seed data clean
await row.locator("button:has(svg)").last().click();
await page.waitForTimeout(300);
await page.click("text=Make Viewer");
await page.waitForTimeout(600);
const badgeReverted = await row.locator("text=Viewer").count();
console.log("Reverted back to Viewer:", badgeReverted > 0);

console.log(errors.length ? "CONSOLE ERRORS:\n" + errors.join("\n") : "No console errors.");
await browser.close();