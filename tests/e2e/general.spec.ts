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
