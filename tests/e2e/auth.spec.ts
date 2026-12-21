import { test, expect } from "@playwright/test";

// Test cases: test-cases/auth.md

test("TC-AUTH-001: Opening the site shows only the login screen", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL("/login");
  await expect(page.getByTestId("login-logo")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();
  await expect(page.getByLabel("Email")).toBeVisible();
  await expect(page.getByLabel("Password", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Log in" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue as guest" })).toBeVisible();
  // No top bar on the login screen
  await expect(page.getByRole("banner")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Search" })).toHaveCount(0);
});

test("TC-AUTH-002: Sign up link switches the form to Sign up and back", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Sign up" }).click();
  await expect(page.getByRole("heading", { name: "Sign up" })).toBeVisible();
  await expect(page.getByLabel("Email")).toBeVisible();
  await expect(page.getByLabel("Password", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();
});

test("TC-AUTH-003: Empty fields are not submitted", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL("/login");
  await expect(page.getByLabel("Email")).toHaveJSProperty("validity.valueMissing", true);
});

test("TC-AUTH-004: Guest sees Search but no Upload tab", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Continue as guest" }).click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { name: "Search" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Search" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Upload" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Log in" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sign up" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Account" })).toHaveCount(0);
});

test("TC-AUTH-005: Guest cannot open the Upload page by its address", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Continue as guest" }).click();
  await expect(page).toHaveURL("/");
  await page.goto("/upload");
  await expect(page).toHaveURL("/login");
});

test("TC-AUTH-006: Guest can go back to the login screen", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Continue as guest" }).click();
  await page.getByRole("link", { name: "Log in" }).click();
  await expect(page).toHaveURL("/login");
  await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();
});

test("TC-AUTH-010: Eye button shows and hides the password", async ({ page }) => {
  await page.goto("/login");
  const password = page.getByLabel("Password", { exact: true });
  await password.fill("secret123");
  await expect(password).toHaveAttribute("type", "password");
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(password).toHaveAttribute("type", "text");
  await expect(password).toHaveValue("secret123");
  await page.getByRole("button", { name: "Hide password" }).click();
  await expect(password).toHaveAttribute("type", "password");
});

test("TC-AUTH-011: Guest can open Sign up from the top bar", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Continue as guest" }).click();
  await expect(page).toHaveURL("/");
  await page.getByRole("link", { name: "Sign up" }).click();
  await expect(page).toHaveURL("/login?mode=signup");
  await expect(page.getByRole("heading", { name: "Sign up" })).toBeVisible();
});

test("TC-AUTH-012: Guest mode is remembered for 7 days", async ({ page, context }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Continue as guest" }).click();
  await expect(page).toHaveURL("/");

  const guest = (await context.cookies()).find((c) => c.name === "tdh_guest");
  const days = (guest!.expires - Date.now() / 1000) / (60 * 60 * 24);
  expect(days).toBeGreaterThan(6.9);
  expect(days).toBeLessThanOrEqual(7);

  // Coming back later: a new tab opens Search straight away
  const again = await context.newPage();
  await again.goto("/");
  await expect(again).toHaveURL("/");
  await expect(again.getByRole("heading", { name: "Search" })).toBeVisible();
});
