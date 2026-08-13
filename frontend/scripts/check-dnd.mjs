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
await page.waitForSelector("text=Website Redesign", { timeout: 5000 });
await page.click("text=Website Redesign");
await page.waitForURL("**/boards/*", { timeout: 5000 });
await page.waitForSelector("text=Backlog", { timeout: 5000 });

// Find a card in Backlog and drag it to To Do column
const sourceCard = page.locator("button:has-text('Audit current site analytics')").first();
await sourceCard.waitFor({ state: "visible" });
const sourceBox = await sourceCard.boundingBox();

const todoColumn = page.locator("text=To Do").first();
const todoBox = await todoColumn.boundingBox();

if (!sourceBox || !todoBox) {
  console.log("FAIL: could not find source card or destination column");
} else {
  await page.mouse.move(sourceBox.x + sourceBox.width / 2, sourceBox.y + sourceBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(sourceBox.x + sourceBox.width / 2 + 50, sourceBox.y - 10, { steps: 5 });
  await page.mouse.move(todoBox.x + 50, todoBox.y + 100, { steps: 10 });
  await page.mouse.move(todoBox.x + 50, todoBox.y + 150, { steps: 5 });
  await page.mouse.up();
  await page.waitForTimeout(1000);

  // Reload and check the card ended up in To Do
  await page.reload({ waitUntil: "load" });
  await page.waitForSelector("text=Backlog", { timeout: 5000 });
  await page.waitForTimeout(500);

  const todoSection = page.locator("div:has(> div > button:has-text('To Do'))").first();
  const movedCardVisible = await page.locator("button:has-text('Audit current site analytics')").count();
  console.log("Card still exists after reload:", movedCardVisible > 0);

  // Print which column contains it by checking DOM structure textually
  const html = await page.content();
  const idx = html.indexOf("Audit current site analytics");
  const before = html.slice(Math.max(0, idx - 3000), idx);
  const lastListNameMatch = [...before.matchAll(/>(Backlog|To Do|In Progress|Review|Done)</g)].pop();
  console.log("Card now appears under list:", lastListNameMatch ? lastListNameMatch[1] : "unknown");
}

console.log(errors.length ? "CONSOLE ERRORS:\n" + errors.join("\n") : "No console errors.");
await browser.close();
