import { test, expect } from "@playwright/test";

// Test cases: test-cases/general.md

test("TC-GEN-001: Site is hidden from search engines", async ({ page, request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  const text = await robots.text();
  expect(text).toContain("User-Agent: *");
  expect(text).toContain("Disallow: /");

  await page.goto("/login");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
});

test("TC-GEN-002: Clouds are shown in the background and do not block the page", async ({ page }) => {
  const clouds = page.getByTestId("cloud-background").locator("svg");
  // What a click in the middle of the first cloud would hit.
  const clickHitsCloud = () =>
    clouds.first().evaluate((cloud) => {
      const box = cloud.getBoundingClientRect();
      const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      return !!hit?.closest('[data-testid="cloud-background"]');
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
