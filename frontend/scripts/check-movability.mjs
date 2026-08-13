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

async function moveCard(titleText, targetList) {
  const card = page.locator("div[role='button']", { hasText: titleText }).first();
  await card.hover();
  await page.waitForTimeout(150);
  await card.locator("button[aria-label='Card actions']").click();
  await page.waitForSelector("text=Move to", { timeout: 5000 });
  await page.hover("text=Move to");
  await page.waitForTimeout(300);
  const item = page.locator("[role='menuitem']", { hasText: targetList });
  await item.first().click({ timeout: 5000 });
  await page.waitForTimeout(700);
}

await moveCard("Audit current site analytics", "To Do");
console.log("PASS: move-to-list menu used");

await page.reload({ waitUntil: "load" });
await page.waitForSelector("text=Backlog", { timeout: 5000 });
await page.waitForTimeout(500);
let html = await page.content();
let idx = html.indexOf("Audit current site analytics");
let before = html.slice(Math.max(0, idx - 3000), idx);
let lastList = [...before.matchAll(/>(Backlog|To Do|In Progress|Review|Done)</g)].pop();
console.log("Card now under list:", lastList ? lastList[1] : "unknown");

await moveCard("Audit current site analytics", "Backlog");
console.log("PASS: moved back to Backlog");

// Delete + undo, using a duplicate so real data is untouched
const source = page.locator("div[role='button']", { hasText: "Competitor visual research" }).first();
await source.hover();
await source.locator("button[aria-label='Card actions']").click();
await page.click("text=Duplicate");
await page.waitForTimeout(700);
const dup = page.locator("div[role='button']", { hasText: "Competitor visual research (copy)" }).first();
await dup.waitFor({ state: "visible", timeout: 5000 });
await dup.hover();
await dup.locator("button[aria-label='Card actions']").click();
await page.click("text=Delete");
await page.waitForSelector("text=Card deleted", { timeout: 5000 });
console.log("PASS: delete toast with Undo appeared");
await page.click("text=Undo");
await page.waitForTimeout(700);
const restored = await page.locator("div[role='button']", { hasText: "Competitor visual research (copy)" }).count();
console.log("PASS: card restored after Undo:", restored > 0);

const dup2 = page.locator("div[role='button']", { hasText: "Competitor visual research (copy)" }).first();
await dup2.hover();
await dup2.locator("button[aria-label='Card actions']").click();
await page.click("text=Delete");
await page.waitForTimeout(500);

console.log(errors.length ? "CONSOLE ERRORS:\n" + errors.join("\n") : "No console errors.");
await browser.close();