// Dev-only visual QA helper (not part of the shipped app).
// Usage: node scripts/shot.mjs <url> <outfile.png> [--dark] [--width=1440] [--height=900] [--wait=selector]
import { chromium } from "playwright";

const [urlArg, outArg, ...rest] = process.argv.slice(2);
const dark = rest.includes("--dark");
const widthArg = rest.find((r) => r.startsWith("--width="));
const heightArg = rest.find((r) => r.startsWith("--height="));
const waitArg = rest.find((r) => r.startsWith("--wait="));
const width = widthArg ? parseInt(widthArg.split("=")[1], 10) : 1440;
const height = heightArg ? parseInt(heightArg.split("=")[1], 10) : 900;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width, height } });
if (dark) {
  await page.addInitScript(() => {
    localStorage.setItem("flowboard-theme", "dark");
  });
}
const errors = [];
page.on("console", (msg) => {
  if (msg.type() === "error") errors.push(msg.text());
});
page.on("pageerror", (err) => errors.push(String(err)));

await page.goto(urlArg, { waitUntil: "load", timeout: 15000 });
if (waitArg) {
  await page.waitForSelector(waitArg.split("=")[1], { timeout: 10000 }).catch(() => {});
}
await page.waitForTimeout(300);
await page.screenshot({ path: outArg, fullPage: false });
await browser.close();

if (errors.length) {
  console.log("CONSOLE ERRORS:\n" + errors.join("\n"));
} else {
  console.log("No console errors.");
}
console.log("Saved " + outArg);
