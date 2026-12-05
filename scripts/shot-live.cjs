const { chromium } = require("@playwright/test");

(async () => {
  const base = process.argv[2] || "http://192.168.1.66:3941";
  const slug = process.argv[3] || "fbzw2cs";
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: "light" });
  const page = await ctx.newPage();

  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.screenshot({ path: "/tmp/shots/live-home.png" });

  await page.goto(`${base}/t/${slug}`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(14000);
  await page.screenshot({ path: "/tmp/shots/live-share.png", fullPage: true });

  console.log(await page.title());
  await browser.close();
})();
