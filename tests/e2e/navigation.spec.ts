import { test, expect } from "@playwright/test";
import { logIn } from "./logIn";

// Test cases: test-cases/navigation.md
// These run as a guest. Upload and Account tabs need a logged-in test user (not automated yet).

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([{ name: "tdh_guest", value: "1", url: baseURL! }]);
});

test("TC-NAV-001: Search page opens by default", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Search · MediaNeed");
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

for (const width of [320, 375]) {
  test(`TC-NAV-006: Top bar fits on a phone screen (${width} px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/");
    for (const name of ["MediaNeed", "Search", "Log in", "Sign up"]) {
      const box = (await page.getByRole("link", { name }).boundingBox())!;
      expect(box.x, `${name}: left edge`).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width, `${name}: right edge`).toBeLessThanOrEqual(width);
      expect(box.height, `${name}: one line`).toBeLessThan(50);
    }
  });
}

for (const width of [1280, 375]) {
  test(`TC-NAV-007: Logo on the login screen takes a guest back to Search (${width} px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/");
    for (const name of ["Log in", "Sign up"]) {
      await page.getByRole("link", { name }).click();
      await expect(page.getByRole("heading", { name })).toBeVisible();
      await page.getByRole("link", { name: "Back to Search" }).click();
      await expect(page).toHaveURL("/");
      await expect(page.getByRole("heading", { name: "Search" })).toBeVisible();
      await expect(page.getByRole("dialog")).toHaveCount(0);
    }
  });
}

test("TC-NAV-007: Logo on the login screen is not a link before entering the site", async ({ page, context }) => {
  await context.clearCookies();
  await page.goto("/");
  await expect(page).toHaveURL("/login");
  await expect(page.getByTestId("login-logo").locator("svg:visible")).toHaveCount(1);
  await page.getByTestId("login-logo").click();
  await expect(page).toHaveURL("/login");
  await expect(page.getByRole("link")).toHaveCount(0);
});

for (const width of [320, 375, 1280]) {
  for (const user of ["guest", "logged-in user"]) {
    test(`TC-NAV-008: Page does not jump down when the top bar appears (${user}, ${width} px)`, async ({ page, browser, baseURL }) => {
      const viewport = { width, height: 740 };
      await page.setViewportSize(viewport);
      if (user === "guest") await page.goto("/");
      else await logIn(page);
      await expect(page.getByTestId("logo")).toBeVisible();

      // Without JavaScript the page stays as it is before the top bar comes from the server.
      const early = await browser.newContext({
        baseURL,
        viewport,
        javaScriptEnabled: false,
        storageState: await page.context().storageState(),
      });
      const earlyPage = await early.newPage();
      for (const path of user === "guest" ? ["/"] : ["/", "/upload", "/create"]) {
        await page.goto(path);
        await expect(page.getByTestId("logo")).toBeVisible();
        await earlyPage.goto(path);
        await expect(earlyPage.getByTestId("logo")).toBeHidden();

        const heading = (await page.getByRole("heading", { level: 1 }).boundingBox())!;
        const earlyHeading = (await earlyPage.getByRole("heading", { level: 1 }).boundingBox())!;
        expect(earlyHeading.y).toBeCloseTo(heading.y, 0);
      }
      await early.close();
    });
  }
}
