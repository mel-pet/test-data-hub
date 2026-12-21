import { test, expect } from "@playwright/test";

// Test cases: test-cases/navigation.md

test("TC-NAV-001: Search page opens by default", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Test Data Hub");
  await expect(page.getByRole("heading", { name: "Search" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Search" })).toHaveAttribute("aria-current", "page");
});

test("TC-NAV-002: Top bar shows logo, Search and Upload tabs, Account icon", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("logo")).toBeVisible();
  await expect(page.getByRole("link", { name: "Search" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Upload" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Account" })).toBeVisible();
});

test("TC-NAV-003: Upload tab opens the Upload page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Upload" }).click();
  await expect(page).toHaveURL("/upload");
  await expect(page.getByRole("heading", { name: "Upload" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Upload" })).toHaveAttribute("aria-current", "page");
});

test("TC-NAV-004: Account icon opens the Account page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Account" }).click();
  await expect(page).toHaveURL("/account");
  await expect(page.getByRole("heading", { name: "Account" })).toBeVisible();
});

test("TC-NAV-005: Logo returns to the Search page", async ({ page }) => {
  await page.goto("/upload");
  await page.getByTestId("logo").click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { name: "Search" })).toBeVisible();
});
