import AxeBuilder from "@axe-core/playwright";
import { test, expect, type Locator, type Page } from "@playwright/test";
import { logIn } from "./logIn";

// Test cases: test-cases/accessibility.md

// Presses a button with the keyboard, not with the mouse.
async function pressEnter(button: Locator) {
  await button.focus();
  await button.press("Enter");
}

async function expectNoProblems(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.html).join(", ")}`)).toEqual([]);
}

// Contrast of the field's border with white, by the WCAG formula.
function borderContrast(field: Locator) {
  return field.evaluate((element) => {
    const [red, green, blue] = getComputedStyle(element)
      .borderTopColor.match(/\d+/g)!
      .map((part) => Number(part) / 255)
      .map((part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4));
    return 1.05 / (0.2126 * red + 0.7152 * green + 0.0722 * blue + 0.05);
  });
}

test("TC-A11Y-001: The keyboard focus is not lost on Search", async ({ page }) => {
  await logIn(page);
  const name = page.getByRole("searchbox", { name: "File name" });

  await name.fill("png");
  await pressEnter(page.getByRole("button", { name: "Clear all" }));
  await expect(name).toHaveValue("");
  await expect(name).toBeFocused();

  await pressEnter(page.getByRole("button", { name: /^Type:/ }));
  await page.getByRole("checkbox", { name: "PNG" }).press("Space");
  await page.keyboard.press("Escape");
  await pressEnter(page.getByRole("button", { name: /^Format:/ }));
  await page.getByRole("checkbox", { name: "Video" }).press("Space");
  await page.keyboard.press("Escape");
  await pressEnter(page.getByRole("button", { name: "Reset Type" }));
  await expect(page.getByRole("button", { name: "Type: Any" })).toBeVisible();
  await expect(name).toBeFocused();

  const download = page.getByRole("button", { name: /^Download/ }).first();
  const downloaded = page.waitForEvent("download");
  await pressEnter(download);
  await downloaded;
  await expect(download).toHaveText("Download");
  await expect(download).toBeFocused();
});

test("TC-A11Y-002: The keyboard focus is not lost after Cancel, Delete and Clear history", async ({ page }) => {
  await logIn(page);
  await page.getByRole("link", { name: "Upload" }).click();
  await page.getByTestId("file-picker").setInputFiles("public/test-files/landscape-1920x1080.jpg");
  await expect(page.getByText("✓ Uploaded")).toBeVisible();

  const deleteUpload = page.getByRole("button", { name: "Delete landscape-1920x1080.jpg" });
  await pressEnter(deleteUpload);
  await expect(page.getByRole("button", { name: "Cancel" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(deleteUpload).toBeFocused();
  await page.keyboard.press("Enter");
  await pressEnter(page.getByRole("button", { name: "Yes, delete" }));
  await expect(page.getByText("landscape-1920x1080.jpg is deleted.")).toBeFocused();

  await page.getByRole("link", { name: "Create" }).click();
  await page.getByRole("button", { name: "Create file" }).click();
  await expect(page.getByRole("list", { name: "Created files" })).toBeVisible();

  await pressEnter(page.getByRole("button", { name: "Account" }));
  const panel = page.getByRole("dialog", { name: "Account" });
  await pressEnter(panel.getByRole("button", { name: /^Delete image-/ }));
  await pressEnter(panel.getByRole("button", { name: "Yes, delete" }));
  await expect(panel.getByText(/^image-.* is deleted\.$/)).toBeFocused();

  await pressEnter(panel.getByRole("button", { name: "Clear history" }));
  await pressEnter(panel.getByRole("button", { name: "Yes, clear" }));
  await expect(panel.getByText("The history is cleared.")).toBeFocused();
});

test("TC-A11Y-006: The keyboard focus is not lost after a failed Log in", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("someone@example.com");
  await page.getByRole("textbox", { name: "Password" }).fill("wrong");
  const button = page.getByRole("button", { name: "Log in", exact: true });
  await pressEnter(button);
  await expect(page.getByText("Invalid login credentials")).toBeVisible();
  await expect(button).toBeFocused();
});

test("TC-A11Y-003: Screen readers get the state of the password rules", async ({ page }) => {
  await page.goto("/login?mode=signup");
  const password = page.getByRole("textbox", { name: "Password" });
  await password.fill("Ab1");

  await expect(page.getByRole("list", { name: "Password rules" })).toMatchAriaSnapshot(`
    - list "Password rules":
      - listitem: At least 6 characters (not met)
      - listitem: One uppercase letter (A–Z) (met)
      - listitem: One digit (0–9) (met)
      - listitem: /One symbol .* \\(not met\\)/
  `);
  await expect(password).toHaveAccessibleDescription(/One digit \(0–9\) \(met\)/);
});

test("TC-A11Y-004: Text and fields have enough contrast", async ({ page }) => {
  await page.goto("/login");
  const email = page.getByLabel("Email");
  await expect(email).toBeVisible();
  await expectNoProblems(page);
  expect(await borderContrast(email)).toBeGreaterThanOrEqual(3);
  await email.click();
  await expect(email).toHaveCSS("border-top-color", "rgb(75, 42, 134)");

  await page.goto("/login?mode=signup");
  await page.getByRole("textbox", { name: "Password" }).fill("Ab1");
  await expectNoProblems(page);

  await logIn(page);
  await page.getByRole("button", { name: /^Format:/ }).click();
  await page.getByRole("checkbox", { name: "Image" }).check();
  await page.keyboard.press("Escape");
  await expectNoProblems(page);
  expect(await borderContrast(page.getByRole("searchbox"))).toBeGreaterThanOrEqual(3);

  await page.getByRole("link", { name: "Upload" }).click();
  const zone = page.getByRole("button", { name: /Drop files here/ });
  await expect(zone).toBeVisible();
  await expectNoProblems(page);
  await zone.hover();
  await expect(zone).toHaveCSS("background-color", "rgb(220, 208, 245)");
  await expectNoProblems(page);

  await page.getByRole("link", { name: "Create" }).click();
  await expect(page.getByRole("button", { name: "Create file" })).toBeVisible();
  await expectNoProblems(page);
  expect(await borderContrast(page.getByLabel("Width, px"))).toBeGreaterThanOrEqual(3);
});

test("TC-A11Y-005: Each page has its own title", async ({ page }) => {
  await page.goto("/login");
  await expect(page).toHaveTitle("Log in · MediaNeed");
  await page.getByRole("button", { name: "Sign up" }).click();
  await expect(page).toHaveTitle("Sign up · MediaNeed");

  await logIn(page);
  await expect(page).toHaveTitle("Search · MediaNeed");
  for (const name of ["Upload", "Create"]) {
    await page.getByRole("link", { name }).click();
    await expect(page).toHaveTitle(`${name} · MediaNeed`);
  }
});
