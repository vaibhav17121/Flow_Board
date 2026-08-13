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

await page.goto("http://localhost:5173/analytics", { waitUntil: "load" });
await page.waitForSelector("text=Completion rate", { timeout: 5000 });
await page.waitForSelector("text=Team workload", { timeout: 5000 });
const workloadRows = await page.locator("td").count();
console.log("Analytics page shows workload rows:", workloadRows > 0);

await page.goto("http://localhost:5173/members", { waitUntil: "load" });
await page.waitForSelector("text=Members", { timeout: 5000 });
await page.waitForTimeout(800);
const memberCount = await page.locator("text=@flowboard.app").count();
console.log("Members page lists members:", memberCount > 0);

// try changing a role (demo is owner, should see menu on non-owner rows)
const menuBtn = page.locator("button:has(svg)").filter({ hasText: "" });
console.log(errors.length ? "CONSOLE ERRORS:\n" + errors.join("\n") : "No console errors.");
await browser.close();