/* Reduced-motion path: non-pinned alternative, no errors */
const { chromium } = require("playwright-core");
const path = require("path");

const EXE = path.join(
  process.env.LOCALAPPDATA,
  "ms-playwright",
  "chromium-1228",
  "chrome-win64",
  "chrome.exe",
);

(async () => {
  const browser = await chromium.launch({
    executablePath: EXE,
    headless: true,
    args: ["--use-angle=default", "--enable-unsafe-swiftshader"],
  });
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: "reduce",
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push("PAGEERROR: " + e.message.slice(0, 200)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 200));
  });

  await page.goto(process.env.PAGE_URL || "http://localhost:3216/", {
    waitUntil: "networkidle",
    timeout: 60000,
  });
  await page.waitForTimeout(3000);
  const s = await page.evaluate(() => ({
    reduced: window.__aurelis?.discrete?.reduced,
    reducedFlag: window.__aurelis?.reducedMotion,
    reducedSection: !!document.getElementById("story-reduced"),
    pinnedStory: !!document.getElementById("story"),
    bootDone: window.__aurelis?.discrete?.bootDone,
  }));
  console.log("reduced-motion state:", JSON.stringify(s));
  await page.screenshot({ path: path.join(__dirname, "shots", "rm-hero.png") });
  await page.evaluate(() => window.scrollTo(0, 1200));
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(__dirname, "shots", "rm-beats.png") });
  console.log("errors:", errors.length);
  errors.slice(0, 8).forEach((e) => console.log("  ERR:", e));
  await browser.close();
  process.exit(errors.length ? 1 : 0);
})().catch((e) => {
  console.error("FAILED:", e.message);
  process.exit(2);
});
