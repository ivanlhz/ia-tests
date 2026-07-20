/* eslint-disable */
/**
 * Headless verification for the AURELIS page.
 * - collects console errors / warnings / pageerrors
 * - scrolls through the pinned story and screenshots key beats
 * - checks WebGL canvas presence and explore-mode entry
 */
const { chromium } = require("playwright-core");
const path = require("path");
const fs = require("fs");

const EXE =
  process.env.CHROME_EXE ||
  path.join(
    process.env.LOCALAPPDATA,
    "ms-playwright",
    "chromium-1228",
    "chrome-win64",
    "chrome.exe",
  );
const URL = process.env.PAGE_URL || "http://localhost:3100/";
const OUT = path.join(__dirname, "shots");

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({
    executablePath: EXE,
    headless: true,
    args: ["--use-angle=default", "--enable-unsafe-swiftshader"],
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  const errors = [];
  const warnings = [];
  page.on("console", (msg) => {
    const t = msg.type();
    if (t === "error") errors.push(msg.text());
    else if (t === "warning") warnings.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push("PAGEERROR: " + err.message));

  console.log("loading", URL);
  await page.goto(URL, { waitUntil: "networkidle", timeout: 60000 });
  /* wait for the boot handshake, then the loader fade */
  await page.waitForFunction(
    () => window.__aurelis && window.__aurelis.discrete.bootDone,
    { timeout: 45000 },
  );
  await page.waitForTimeout(2200);

  const state = await page.evaluate(() => ({
    canvas: !!document.querySelector("canvas"),
    story: !!document.getElementById("story"),
    title: document.title,
    bodyH: document.body.scrollHeight,
    innerH: window.innerHeight,
  }));
  console.log("page state:", JSON.stringify(state));

  await page.screenshot({ path: path.join(OUT, "00-intro.png") });

  /* scroll through the story in steps, screenshotting key beats */
  const geo = await page.evaluate(() => {
    const el = document.getElementById("story");
    const r = el.getBoundingClientRect();
    return {
      top: r.top + window.scrollY,
      scrollable: r.height - window.innerHeight,
    };
  });
  const stops = [
    ["01-exterior", 0.22],
    ["02-dial", 0.4],
    ["03-calibre", 0.58],
    ["04-escapement", 0.77],
    ["05-reassembly", 0.9],
    ["06-final", 0.99],
  ];
  const jump = (p) =>
    page.evaluate(
      ({ top, scrollable, p }) =>
        window.scrollTo(0, Math.floor(top + scrollable * p)),
      { top: geo.top, scrollable: geo.scrollable, p },
    );
  for (const [name, p] of stops) {
    await jump(p);
    await page.waitForTimeout(2400);
    await page.screenshot({ path: path.join(OUT, name + ".png") });
  }

  /* jump determinism: jump back to dial beat and forward again */
  await jump(0.4);
  await page.waitForTimeout(2200);
  await page.screenshot({ path: path.join(OUT, "07-jump-back-dial.png") });

  /* post-story sections */
  await page.evaluate(() =>
    document.getElementById("specs")?.scrollIntoView({ behavior: "instant" }),
  );
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(OUT, "08-specs.png") });

  await page.evaluate(() =>
    document.getElementById("request")?.scrollIntoView({ behavior: "instant" }),
  );
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(OUT, "09-final-cta.png") });

  /* explore mode: scroll to end of story first */
  await jump(0.985);
  await page.waitForTimeout(1800);
  const exploreBtn = await page.$('button:has-text("Explore the movement")');
  console.log("explore button visible:", !!exploreBtn);
  if (exploreBtn) {
    await exploreBtn.click();
    await page.waitForTimeout(1600);
    await page.screenshot({ path: path.join(OUT, "10-explore.png") });
    const partBtn = await page.$('nav[aria-label="Movement components"] button');
    if (partBtn) {
      await partBtn.click();
      await page.waitForTimeout(900);
      await page.screenshot({ path: path.join(OUT, "11-explore-selected.png") });
    }
  }

  /* request dialog */
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await page.evaluate(() =>
    document.getElementById("request")?.scrollIntoView({ behavior: "instant" }),
  );
  await page.waitForTimeout(700);
  const reqBtn = await page.$('button:has-text("Request private access")');
  if (reqBtn) {
    await reqBtn.click();
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(OUT, "12-dialog.png") });
    await page.fill('input[autocomplete="name"]', "Test Collector");
    await page.fill('input[autocomplete="email"]', "test@example.com");
    await page.click('button:has-text("Submit request")');
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(OUT, "13-dialog-sent.png") });
  }

  console.log("\n=== console errors:", errors.length);
  errors.slice(0, 20).forEach((e) => console.log("  ERR:", e.slice(0, 300)));
  console.log("=== console warnings:", warnings.length);
  warnings.slice(0, 20).forEach((w) => console.log("  WARN:", w.slice(0, 300)));

  await browser.close();
  process.exit(errors.length ? 1 : 0);
})().catch((e) => {
  console.error("VERIFY FAILED:", e);
  process.exit(2);
});
