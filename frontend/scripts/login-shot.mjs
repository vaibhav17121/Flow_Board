// Dev-only: log in as demo user, then screenshot a given path.
import { chromium } from "playwright";

const [pathArg, outArg, ...rest] = process.argv.slice(2);
const dark = rest.includes("--dark");
const widthArg = rest.find((r) => r.startsWith("--width="));
const heightArg = rest.find((r) => r.startsWith("--height="));
const width = widthArg ? parseInt(widthArg.split("=")[1], 10) : 1440;
const height = heightArg ? parseInt(heightArg.split("=")[1], 10) : 900;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width, height } });
if (dark) {
  await page.addInitScript(() => localStorage.setItem("flowboard-theme", "dark"));
}
const errors = [];
page.on("console", (msg) => msg.type() === "error" && errors.push(msg.text()));
page.on("pageerror", (err) => errors.push(String(err)));

await page.goto("http://localhost:5173/login", { waitUntil: "load" });
await page.fill('input[id="email"]', "demo@flowboard.app");
await page.fill('input[id="password"]', "demo1234");
await page.click('button[type="submit"]');
await page.waitForURL("**/dashboard", { timeout: 10000 });
await page.waitForTimeout(400);

if (pathArg !== "/dashboard") {
  await page.goto("http://localhost:5173" + pathArg, { waitUntil: "load" });
}
await page.waitForTimeout(600);
await page.screenshot({ path: outArg });

console.log(errors.length ? "CONSOLE ERRORS:\n" + errors.join("\n") : "No console errors.");
console.log("Saved " + outArg);
await browser.close();
