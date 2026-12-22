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
