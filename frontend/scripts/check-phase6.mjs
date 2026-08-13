import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
page.on("pageerror", (err) => errors.push(String(err)));

await page.goto("http://localhost:5173/login", { waitUntil: "load" });
await page.fill('input[id="email"]', "priya@flowboard.app");
await page.fill('input[id="password"]', "demo1234");
await page.click('button[type="submit"]');
await page.waitForURL("**/dashboard", { timeout: 10000 });

// Notification bell should show unread badge (priya has assignment notifications from earlier)
await page.waitForTimeout(1000);
const bellBadge = await page.locator("button[aria-label='Notifications'] span").count();
console.log("Notification badge present:", bellBadge > 0);

await page.click("button[aria-label='Notifications']");
await page.waitForSelector("text=Notifications", { timeout: 5000 });
const notifText = await page.locator("text=You were assigned").count();
console.log("Notification list shows assignment:", notifText > 0);
await page.keyboard.press("Escape");

// Command palette via Ctrl+K
await page.keyboard.press("Control+k");
await page.waitForSelector("input[placeholder*='Search boards']", { timeout: 5000 });
console.log("PASS: command palette opened via Ctrl+K");

await page.fill("input[placeholder*='Search boards']", "Website");
await page.waitForTimeout(600);
const boardResult = await page.locator("text=Website Redesign").count();
console.log("Command palette search finds board:", boardResult > 0);

await page.keyboard.press("Escape");
await page.waitForTimeout(300);

// Inbox page
await page.goto("http://localhost:5173/inbox", { waitUntil: "load" });
await page.waitForSelector("text=Inbox", { timeout: 5000 });
const inboxNotif = await page.locator("text=You were assigned").count();
console.log("Inbox page shows notifications:", inboxNotif > 0);

console.log(errors.length ? "CONSOLE ERRORS:\n" + errors.join("\n") : "No console errors.");
await browser.close();
