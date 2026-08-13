// Dev-only smoke test: drives the real register -> dashboard -> refresh-persists flow.
import { chromium } from "playwright";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
page.on("pageerror", (err) => errors.push(String(err)));

const email = `smoke_${Date.now()}@example.com`;

await page.goto("http://localhost:5173/register", { waitUntil: "load" });
await page.fill('input[id="name"]', "Smoke Tester");
await page.fill('input[id="email"]', email);
await page.fill('input[id="password"]', "smokepass123");
await page.click('button[type="submit"]');
await page.waitForURL("**/dashboard", { timeout: 10000 });
await page.waitForSelector("text=Welcome,", { timeout: 5000 });
console.log("PASS: register -> redirected to dashboard");

const heading = await page.textContent("h1");
console.log("Dashboard heading:", heading);

await page.reload({ waitUntil: "load" });
await page.waitForTimeout(500);
const url = page.url();
if (url.includes("/dashboard")) {
  console.log("PASS: session persisted after reload");
} else {
  console.log("FAIL: bounced to", url);
}

if (errors.length) {
  console.log("CONSOLE ERRORS:\n" + errors.join("\n"));
} else {
  console.log("No console errors during flow.");
}

await browser.close();
