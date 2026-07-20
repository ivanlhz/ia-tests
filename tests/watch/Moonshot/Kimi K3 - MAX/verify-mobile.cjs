/* Mobile 375px verification: story renders, no console errors, layout holds */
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
  const page = await browser.newPage({
    viewport: { width: 375, height: 720 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push("PAGEERROR: " + e.message.slice(0, 200)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 200));
  });

  await page.goto(process.env.PAGE_URL || "http://localhost:3215/", {
    waitUntil: "networkidle",
    timeout: 60000,
  });
  await page.waitForFunction(() => window.__aurelis?.discrete?.bootDone, { timeout: 45000 });
  await page.waitForTimeout(2200);

  const state = await page.evaluate(() => ({
    hScroll: document.documentElement.scrollWidth > window.innerWidth + 1,
    quality: window.__aurelis?.quality,
    isMobile: window.__aurelis?.isMobile,
  }));
  console.log("mobile state:", JSON.stringify(state));

  await page.screenshot({ path: path.join(__dirname, "shots", "m0-intro.png") });

  const bodyH = await page.evaluate(() => document.body.scrollHeight);
  const innerH = 720;
  for (const [name, p] of [["m1-dial", 0.4], ["m2-escapement", 0.77], ["m3-final", 0.99]]) {
    await page.evaluate((y) => window.scrollTo(0, y), Math.floor((bodyH - innerH) * p));
    await page.waitForTimeout(2200);
    await page.screenshot({ path: path.join(__dirname, "shots", name + ".png") });
  }

  /* mobile menu */
  const burger = await page.$('button[aria-label*="menu" i], button[aria-expanded]');
  console.log("burger found:", !!burger);
  if (burger) {
    await burger.tap().catch(() => burger.click());
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(__dirname, "shots", "m4-menu.png") });
  }

  console.log("mobile errors:", errors.length);
  errors.slice(0, 10).forEach((e) => console.log("  ERR:", e));
  await browser.close();
  process.exit(errors.length ? 1 : 0);
})().catch((e) => {
  console.error("FAILED:", e.message);
  process.exit(2);
});
