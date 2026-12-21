import { test, expect } from "@playwright/test";

// Test cases: test-cases/navigation.md
// These run as a guest. Upload and Account tabs need a logged-in test user (not automated yet).

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([{ name: "tdh_guest", value: "1", url: baseURL! }]);
});

test("TC-NAV-001: Search page opens by default", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Test Data Hub");
  await expect(page.getByRole("heading", { name: "Search" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Search" })).toHaveAttribute("aria-current", "page");
});

test("TC-NAV-002: Top bar shows logo, Search tab, Log in and Sign up", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("logo")).toBeVisible();
  await expect(page.getByRole("link", { name: "Search" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Log in" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sign up" })).toBeVisible();
});

test("TC-NAV-005: Logo opens the Search page", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("logo").click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { name: "Search" })).toBeVisible();
});
