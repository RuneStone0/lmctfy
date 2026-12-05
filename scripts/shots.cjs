const { chromium } = require("@playwright/test");

(async () => {
  const browser = await chromium.launch();
  const shots = [];

  // Desktop home
  const desk = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: "light" });
  const p1 = await desk.newPage();
  await p1.goto("http://127.0.0.1:3941/", { waitUntil: "networkidle" });
  await p1.screenshot({ path: "/tmp/shots/home-light.png", fullPage: false });
  shots.push("home-light");

  // Desktop home dark
  const dark = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: "dark" });
  const p2 = await dark.newPage();
  await p2.goto("http://127.0.0.1:3941/", { waitUntil: "networkidle" });
  await p2.screenshot({ path: "/tmp/shots/home-dark.png", fullPage: false });
  shots.push("home-dark");

  // Mobile home
  const mob = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: "light" });
  const p3 = await mob.newPage();
  await p3.goto("http://127.0.0.1:3941/", { waitUntil: "networkidle" });
  await p3.screenshot({ path: "/tmp/shots/home-mobile.png", fullPage: true });
  shots.push("home-mobile");

  // Share page mid-animation and finished
  const s = await browser.newContext({ viewport: { width: 1100, height: 950 }, colorScheme: "light" });
  const p4 = await s.newPage();
  await p4.goto("http://127.0.0.1:3941/t/jhg56dk", { waitUntil: "domcontentloaded" });
  await p4.waitForTimeout(2600);
  await p4.screenshot({ path: "/tmp/shots/share-typing.png" });
  await p4.waitForTimeout(3000);
  await p4.screenshot({ path: "/tmp/shots/share-answer.png" });
  await p4.waitForTimeout(9000);
  await p4.screenshot({ path: "/tmp/shots/share-done.png", fullPage: true });
  shots.push("share-typing", "share-answer", "share-done");

  // Share page on mobile dark
  const sm = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: "dark" });
  const p5 = await sm.newPage();
  await p5.goto("http://127.0.0.1:3941/t/jhg56dk", { waitUntil: "domcontentloaded" });
  await p5.waitForTimeout(14000);
  await p5.screenshot({ path: "/tmp/shots/share-mobile-dark.png", fullPage: true });
  shots.push("share-mobile-dark");

  // horizontal overflow check at 390px
  const overflow = await p3.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth,
    clientW: document.documentElement.clientWidth,
  }));

  console.log(JSON.stringify({ shots, overflow }));
  await browser.close();
})();
