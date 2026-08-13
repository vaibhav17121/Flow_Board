import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
const errors = [];
page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
page.on("pageerror", (err) => errors.push(String(err)));

async function checkOverflow(label) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
  console.log(`${label}: horizontal overflow = ${overflow}`);
}

await page.goto("http://localhost:5173/login", { waitUntil: "load" });
await page.fill('input[id="email"]', "demo@flowboard.app");
await page.fill('input[id="password"]', "demo1234");
await page.click('button[type="submit"]');
await page.waitForURL("**/dashboard", { timeout: 10000 });
await page.waitForTimeout(500);
await checkOverflow("Dashboard");

// mobile nav opens
await page.click("button[aria-label='Open menu']");
const drawer = page.locator("[role='dialog']");
await drawer.locator("text=Boards").waitFor({ timeout: 5000 });
console.log("PASS: mobile nav drawer opens");
await drawer.locator("text=Boards").click();
await page.waitForURL("**/boards", { timeout: 5000 });
await page.waitForTimeout(500);
await checkOverflow("Boards page");

await page.click("text=Website Redesign");
await page.waitForURL("**/boards/*", { timeout: 5000 });
await page.waitForSelector("text=Backlog", { timeout: 5000 });
await checkOverflow("Board detail (kanban)");

// open a card, verify it fills the viewport (full-screen sheet on mobile)
await page.click("text=Competitor visual research");
await page.waitForSelector("text=Description", { timeout: 5000 });
const box = await page.locator("[role='dialog']").first().boundingBox();
console.log("Card modal size:", box, "viewport: 390x844");
console.log("PASS: card modal is full-screen on mobile:", box && box.width >= 385 && box.height >= 800);

console.log(errors.length ? "CONSOLE ERRORS:\n" + errors.join("\n") : "No console errors.");
await browser.close();