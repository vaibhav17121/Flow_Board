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
await page.click("text=Website Redesign");
await page.waitForURL("**/boards/*", { timeout: 5000 });
await page.waitForSelector("text=Backlog", { timeout: 5000 });

await page.click("text=Competitor visual research");
await page.waitForSelector("text=Description", { timeout: 5000 });
console.log("PASS: card modal opened");

// Add a comment
await page.fill("textarea[placeholder*='Write a comment']", "This is a smoke-test comment");
await page.click("button:has-text('Comment')");
await page.waitForSelector("text=This is a smoke-test comment", { timeout: 5000 });
console.log("PASS: comment added and rendered");

// Set priority to High
try {
  await page.getByRole("combobox").click({ timeout: 5000 });
  await page.waitForTimeout(200);
  await page.getByRole("option", { name: "High" }).click({ timeout: 5000 });
  await page.waitForTimeout(500);
  console.log("PASS: priority select interacted");
} catch (e) {
  console.log("FAIL priority select:", e.message.split("\n")[0]);
  console.log("--- HTML near Priority ---");
  const html = await page.content();
  const idx = html.indexOf("Priority");
  console.log(html.slice(idx, idx + 500));
}

// Add checklist item toggle - click first checkbox
try {
  const firstCheckbox = page.locator("button[role='checkbox']").first();
  await firstCheckbox.click({ timeout: 5000 });
  await page.waitForTimeout(500);
  console.log("PASS: checklist item toggled");
} catch (e) {
  console.log("FAIL checklist toggle:", e.message.split("\n")[0]);
}

// Close and reopen to verify persistence
await page.keyboard.press("Escape");
await page.waitForTimeout(300);
await page.click("text=Competitor visual research", { timeout: 5000 });
await page.waitForSelector("text=This is a smoke-test comment", { timeout: 5000 });
console.log("PASS: comment persisted after reopening card");

console.log(errors.length ? "CONSOLE ERRORS:\n" + errors.join("\n") : "No console errors.");
await browser.close();
