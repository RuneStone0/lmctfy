const { chromium } = require("@playwright/test");

(async () => {
  const base = process.argv[2] || "http://127.0.0.1:4173";
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: "light" });
  const page = await ctx.newPage();

  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.screenshot({ path: "/tmp/shots/static-home.png" });

  await page.getByTestId("question-input").fill("why is my docker container exiting immediately");
  await page.getByTestId("create").click();
  await page.screenshot({ path: "/tmp/shots/static-result.png" });

  const url = await page.getByTestId("share-url").inputValue();
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(13000);
  await page.screenshot({ path: "/tmp/shots/static-share.png" });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.screenshot({ path: "/tmp/shots/static-mobile.png", fullPage: true });

  console.log("share url:", url);
  console.log("share url length:", url.length);
  await browser.close();
})();
