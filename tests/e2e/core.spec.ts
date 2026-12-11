import { expect, test } from "@playwright/test";

test("create a link from the composer and open it [core-loop]", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("hero-title")).toContainText("Let me");

  await page.getByTestId("question-input").fill("why is my docker container exiting immediately");
  await page.getByTestId("provider-claude").click();
  await expect(page.getByTestId("provider-claude")).toHaveAttribute("aria-pressed", "true");

  await page.getByTestId("create").click();

  await expect(page.getByTestId("share-result")).toBeVisible();
  const url = await page.getByTestId("share-url").inputValue();
  expect(url).toMatch(/\/t\/\?d=v1\.c\.[A-Za-z0-9._-]+$/);

  // The question travels inside the link, so opening it needs no server state.
  await page.goto(url);
  await expect(page.getByTestId("stage")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Let me Claude that for you");
});

test("a link replays itself with no API call [answer-reveal]", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("question-input").fill("how do i exit vim");
  await page.getByTestId("create").click();
  const url = await page.getByTestId("share-url").inputValue();

  const apiCalls: string[] = [];
  page.on("request", (req) => {
    if (new URL(req.url()).pathname.startsWith("/api")) apiCalls.push(req.url());
  });

  await page.goto(url);
  await page.getByRole("button", { name: /skip the theatre/i }).click();
  await expect(page.getByTestId("open-provider")).toBeVisible();
  await expect(page.getByTestId("open-provider")).toHaveAttribute("href", /claude\.ai\/new\?q=/);
  expect(apiCalls).toEqual([]);
});

test("a mangled link degrades to a polite dead end [bad-link]", async ({ page }) => {
  await page.goto("/t/v1.c.notbase64!!");
  await expect(page.getByText("This link got cut off in transit.")).toBeVisible();
  await expect(page.getByRole("link", { name: "make one" })).toBeVisible();
});

test("the model switch rewrites the whole page [provider-switch]", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("hero-title")).toContainText("Let me Claude that for you");

  await page.getByTestId("provider-grok").click();
  await expect(page.getByTestId("hero-title")).toContainText("Let me Grok that for you");
  await expect(page.getByTestId("create")).toContainText("Make the Grok link");
  await expect(page.getByTestId("provider-quip")).toContainText("attitude");
  await expect(page.getByTestId("preview")).toHaveAttribute("data-host", "grok.com");

  const accent = await page.evaluate(() => {
    const el = document.querySelector("[style*='--accent']") as HTMLElement;
    return getComputedStyle(el).getPropertyValue("--accent").trim();
  });
  expect(accent).toBe("#1c1c22");

  await page.getByTestId("question-input").fill("should i buy bitcoin");
  await page.getByTestId("create").click();
  const url = await page.getByTestId("share-url").inputValue();
  expect(url).toContain("/t/?d=v1.x.");

  await page.goto(url);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Let me Grok that for you");
  await page.getByRole("button", { name: /skip the theatre/i }).click();
  await expect(page.getByTestId("open-provider")).toHaveAttribute("href", /grok\.com/);
});

test("the home page survives a phone and does not scroll sideways [mobile-layout]", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const overflow = await page.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth,
    clientW: document.documentElement.clientWidth,
  }));
  expect(overflow.scrollW).toBeLessThanOrEqual(overflow.clientW + 1);

  for (const id of ["question-input", "provider-claude", "create"]) {
    const box = await page.getByTestId(id).boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }

  await page.getByTestId("question-input").fill("is a hot dog a sandwich");
  await expect(page.getByTestId("create")).toBeEnabled();
});
