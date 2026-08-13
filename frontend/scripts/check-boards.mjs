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

await page.goto("http://localhost:5173/boards", { waitUntil: "load" });
await page.waitForSelector("text=Boards", { timeout: 5000 });
const boardNames = await page.locator("a[href^='/boards/']").allTextContents();
console.log("Boards page shows:", boardNames.map((t) => t.replace(/\s+/g, " ").trim()));

await page.click("text=Website Redesign");
await page.waitForURL("**/boards/*", { timeout: 5000 });
await page.waitForSelector("text=Backlog", { timeout: 5000 });
const listNames = await page.locator("button").allTextContents();
const cardCount = await page.locator("[class*='KanbanCard'], button:has-text('Audit current site analytics')").count();
console.log("Board detail loaded. Sample card present:", cardCount > 0 || listNames.some((t) => t.includes("Audit current site analytics")));

console.log(errors.length ? "CONSOLE ERRORS:\n" + errors.join("\n") : "No console errors.");
await browser.close();
