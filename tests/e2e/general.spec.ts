import { test, expect } from "@playwright/test";
import { logIn } from "./logIn";

// Test cases: test-cases/general.md

test("TC-GEN-001: Search engines may find the site", async ({ page, request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  const text = await robots.text();
  expect(text).toContain("User-Agent: *");
  expect(text).toContain("Allow: /");
  expect(text).not.toContain("Disallow");

  for (const address of ["/login", "/login?mode=signup"]) {
    const response = await page.goto(address);
    expect(response!.headers()["x-robots-tag"]).toBeUndefined();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://medianeed.vercel.app/login");
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  }
});

test("TC-GEN-002: Browser tab shows the site icon", async ({ page, request }) => {
  await page.goto("/login");

  const icons = [
    { link: 'link[rel="icon"][type="image/svg+xml"]', type: "image/svg+xml" },
    { link: 'link[rel="icon"][href*="favicon.ico"]', type: "image/x-icon" },
    { link: 'link[rel="apple-touch-icon"]', type: "image/png" },
  ];

  for (const icon of icons) {
    const href = await page.locator(icon.link).getAttribute("href");
    // No redirects: the icon must open without logging in.
    const response = await request.get(href!, { maxRedirects: 0 });
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain(icon.type);
  }
});

test("TC-GEN-005: Search, Upload and Create are a little smaller on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 650 });
  await logIn(page);
  await expect(page.getByRole("heading", { name: "Search" })).toHaveCSS("font-size", "24px");
  await expect(page.getByRole("button", { name: "Download" }).nth(4)).toBeInViewport({ ratio: 1 });
  const filterTops = await page
    .getByRole("button", { name: /^(Format|Type|Size)/ })
    .evaluateAll((buttons) => buttons.map((button) => button.getBoundingClientRect().top));
  expect(filterTops).toHaveLength(3);
  expect(new Set(filterTops).size, "all filters are on one line").toBe(1);
  // iPhone zooms the page in when the text of a tapped field is smaller than 16 px.
  await expect(page.getByPlaceholder("Search by file name")).toHaveCSS("font-size", "16px");

  // The tabs are as big as on a computer, and a tap a little above or below them counts too.
  await expect(page.getByRole("link", { name: "Upload" })).toHaveCSS("font-size", "16px");
  const tab = (await page.getByRole("link", { name: "Upload" }).boundingBox())!;
  await page.mouse.click(tab.x + tab.width / 2, tab.y + tab.height + 6);
  await expect(page).toHaveURL("/upload");
  await expect(page.getByRole("button", { name: /Drop files here/ })).toBeInViewport({ ratio: 1 });
  // The size limit is under all the types, not in a line with them.
  const audio = (await page.getByText("Audio: MP3, WAV, OGG").boundingBox())!;
  const limit = (await page.getByText("Up to 50 MB each").boundingBox())!;
  expect(limit.y).toBeGreaterThan(audio.y + audio.height);

  await page.getByRole("link", { name: "Create" }).click();
  await expect(page.getByRole("button", { name: "Create file" })).toBeInViewport({ ratio: 1 });
  await expect(page.getByText(/^The file opens normally/)).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("spinbutton").or(page.getByRole("textbox")).first()).toHaveCSS("font-size", "16px");
});

test("TC-GEN-003: Clouds are shown in the background and do not block the page", async ({ page }) => {
  const clouds = page.getByTestId("clouds-sky").locator("svg");
  // What a click in the middle of the first cloud would hit.
  const clickHitsCloud = () =>
    clouds.first().evaluate((cloud) => {
      const box = cloud.getBoundingClientRect();
      const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      return !!hit?.closest('[data-testid="clouds-sky"]');
    });

  await page.goto("/login");
  await expect(clouds.first()).toBeVisible();
  expect(await clickHitsCloud()).toBe(false);

  await page.getByRole("button", { name: "Continue as guest" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Continue as guest" }).click();
  await expect(page.getByRole("heading", { name: "Search" })).toBeVisible();
  await expect(clouds.first()).toBeVisible();
  expect(await clickHitsCloud()).toBe(false);
});

test("TC-GEN-004: Other sites cannot show this site inside their pages", async ({ page, baseURL, request }) => {
  const headers = (await request.get("/login")).headers();
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["content-security-policy"]).toBe("frame-ancestors 'none'");

  // The browser refuses the frame on every address, even the site's own. That one is used here, because
  // Chrome also blocks a made-up site from opening localhost, and then this would pass without the headers.
  await page.goto("/login");
  const refused = page.waitForEvent("requestfailed", (failed) => failed.url() === `${baseURL}/login`);
  await page.evaluate(() => {
    document.body.append(Object.assign(document.createElement("iframe"), { src: "/login" }));
  });
  expect((await refused).failure()?.errorText).toContain("ERR_BLOCKED_BY_RESPONSE");
});
