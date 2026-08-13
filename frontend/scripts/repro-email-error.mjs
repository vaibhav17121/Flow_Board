import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });

await page.goto("http://localhost:5173/login", { waitUntil: "load" });
await page.fill('input[id="email"]', "notanemail");
await page.fill('input[id="password"]', "somepassword");
await page.click('button[type="submit"]');
await page.waitForTimeout(800);
const bodyText = await page.locator("body").innerText();
console.log("--- LOGIN PAGE BODY TEXT ---");
console.log(bodyText);

await page.goto("http://localhost:5173/register", { waitUntil: "load" });
await page.fill('input[id="name"]', "Test User");
await page.fill('input[id="email"]', "notanemail");
await page.fill('input[id="password"]', "somepassword123");
await page.click('button[type="submit"]');
await page.waitForTimeout(800);
const bodyText2 = await page.locator("body").innerText();
console.log("--- REGISTER PAGE BODY TEXT ---");
console.log(bodyText2);

await browser.close();
