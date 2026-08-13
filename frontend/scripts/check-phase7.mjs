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

// Board-level views
await page.goto("http://localhost:5173/boards", { waitUntil: "load" });
await page.click("text=Website Redesign");
await page.waitForURL("**/boards/*", { timeout: 5000 });
await page.waitForSelector("text=Backlog", { timeout: 5000 });

await page.click("button:has-text('List')");
await page.waitForSelector("text=Assignee", { timeout: 5000 });
console.log("PASS: board List view renders");

await page.click("button:has-text('Calendar')");
await page.waitForSelector("text=Today", { timeout: 5000 });
console.log("PASS: board Calendar view renders");

await page.click("button:has-text('Timeline')");
await page.waitForTimeout(500);
const timelineHasBars = await page.locator("button[title]").count();
console.log("Board Timeline view renders bars:", timelineHasBars > 0);

// Global Calendar page
await page.goto("http://localhost:5173/calendar", { waitUntil: "load" });
await page.waitForSelector("text=Today", { timeout: 5000 });
console.log("PASS: global Calendar page renders");

// Global Timeline page
await page.goto("http://localhost:5173/timeline", { waitUntil: "load" });
await page.waitForTimeout(800);
console.log("PASS: global Timeline page navigated without crash");

// My Tasks page
await page.goto("http://localhost:5173/my-tasks", { waitUntil: "load" });
await page.waitForSelector("text=My Tasks", { timeout: 5000 });
const taskRows = await page.locator("td").count();
console.log("My Tasks shows rows:", taskRows > 0);

console.log(errors.length ? "CONSOLE ERRORS:\n" + errors.join("\n") : "No console errors.");
await browser.close();