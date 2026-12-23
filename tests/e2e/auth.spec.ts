import { test, expect, type Page } from "@playwright/test";
import { logIn } from "./logIn";

// Test cases: test-cases/auth.md

const guestPopup = (page: Page) => page.getByRole("dialog", { name: "Guest access is limited" });

// Enters the site as a guest and closes the limited access popup.
async function enterAsGuest(page: Page) {
  await page.getByRole("button", { name: "Continue as guest" }).click();
  await guestPopup(page).getByRole("button", { name: "Continue as guest" }).click();
  await expect(guestPopup(page)).toBeHidden();
}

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

test("TC-AUTH-004: Guest sees Search but no Upload and Create tabs", async ({ page }) => {
  await page.goto("/login");
  await enterAsGuest(page);
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { name: "Search" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Search" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Upload" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Create", exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Log in" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sign up" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Account" })).toHaveCount(0);
});

test("TC-AUTH-005: Guest cannot open the Upload and Create pages by their addresses", async ({ page }) => {
  await page.goto("/login");
  await enterAsGuest(page);
  await expect(page).toHaveURL("/");
  for (const address of ["/upload", "/create"]) {
    await page.goto(address);
    await expect(page).toHaveURL("/login");
  }
});

test("TC-AUTH-006: Guest can go back to the login screen", async ({ page }) => {
  await page.goto("/login");
  await enterAsGuest(page);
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
  await enterAsGuest(page);
  await expect(page).toHaveURL("/");
  await page.getByRole("link", { name: "Sign up" }).click();
  await expect(page).toHaveURL("/login?mode=signup");
  await expect(page.getByRole("heading", { name: "Sign up" })).toBeVisible();
});

test("TC-AUTH-012: Guest mode is remembered for 7 days", async ({ page, context }) => {
  await page.goto("/login");
  await enterAsGuest(page);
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

test("TC-AUTH-013: Sign up shows password rules that tick as you type", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("list", { name: "Password rules" })).toHaveCount(0);

  await page.goto("/login?mode=signup");
  const rules = page.getByRole("list", { name: "Password rules" });
  await expect(rules.getByRole("listitem")).toHaveCount(4);
  await expect(rules.locator('[data-ok="true"]')).toHaveCount(0);

  const password = page.getByLabel("Password", { exact: true });
  await password.fill("abcdef");
  await expect(rules.getByText("At least 6 characters")).toHaveAttribute("data-ok", "true");
  await expect(rules.locator('[data-ok="true"]')).toHaveCount(1);

  await password.fill("Abcde1!");
  await expect(rules.locator('[data-ok="true"]')).toHaveCount(4);
});

const weakPasswords = [
  { password: "Ab1!", missing: "too short" },
  { password: "abcde1!", missing: "no uppercase letter" },
  { password: "Abcdef!", missing: "no digit" },
  { password: "Abcde12", missing: "no symbol" },
  { password: "Abcd1ї", missing: "a Cyrillic letter instead of a symbol" },
];

for (const { password, missing } of weakPasswords) {
  test(`TC-AUTH-014: Sign up is blocked for a weak password (${missing})`, async ({ page }) => {
    await page.goto("/login?mode=signup");
    await page.getByLabel("Email").fill("new.user@example.com");
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Sign up" }).click();
    await expect(
      page.getByText("The password does not meet all the rules below the field."),
    ).toBeVisible();
    await expect(page).toHaveURL("/login?mode=signup");
  });
}

test("TC-AUTH-016: Guest sees a popup about limited access on the Search page", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Continue as guest" }).click();
  await expect(page).toHaveURL("/");
  await expect(guestPopup(page)).toBeVisible();
  await expect(guestPopup(page)).toContainText("create a free account");

  await guestPopup(page).getByRole("button", { name: "Continue as guest" }).click();
  await expect(guestPopup(page)).toBeHidden();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { name: "Search" })).toBeVisible();
});

test("TC-AUTH-017: Create account in the guest popup opens Sign up", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Continue as guest" }).click();
  await guestPopup(page).getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL("/login?mode=signup");
  await expect(page.getByRole("heading", { name: "Sign up" })).toBeVisible();
  // The form is not blocked by the closed popup
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();
});

test("TC-AUTH-018: Esc closes the guest popup and the guest stays on Search", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Continue as guest" }).click();
  await expect(guestPopup(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(guestPopup(page)).toBeHidden();
  await expect(page).toHaveURL("/");
});

test("TC-AUTH-019: Guest popup is shown once per entry", async ({ page }) => {
  await page.goto("/login");
  await enterAsGuest(page);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Search" })).toBeVisible();
  await expect(guestPopup(page)).toBeHidden();

  // Entering as a guest again shows it again
  await page.getByRole("link", { name: "Log in" }).click();
  await expect(page).toHaveURL("/login");
  await page.getByRole("button", { name: "Continue as guest" }).click();
  await expect(page).toHaveURL("/");
  await expect(guestPopup(page)).toBeVisible();
});

for (const width of [320, 375]) {
  test(`TC-AUTH-020: Login form fits on a phone screen (${width} px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/login");
    // The form is in the page a moment before it is shown, and a hidden field has no size.
    await expect(page.getByRole("textbox", { name: "Password" })).toBeVisible();
    const email = (await page.getByLabel("Email").boundingBox())!;
    const password = (await page.getByRole("textbox", { name: "Password" }).boundingBox())!;
    expect(password.x).toBeCloseTo(email.x, 0);
    expect(password.width).toBeCloseTo(email.width, 0);
  });
}

test("TC-AUTH-021: Password is hidden again after Log out", async ({ page }) => {
  const password = page.getByRole("textbox", { name: "Password" });
  await page.goto("/login");
  await page.getByLabel("Email").fill("eye@example.com");
  await password.fill("Test-1");
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(password).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByRole("heading", { name: "Search" })).toBeVisible();

  await page.getByRole("button", { name: "Account" }).click();
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL("/login");
  await expect(password).toBeVisible();
  await expect(password).toHaveAttribute("type", "password");
  await expect(password).toHaveValue("");
  await expect(page.getByRole("button", { name: "Show password" })).toBeVisible();
});

test("TC-AUTH-022: Typed password is cleared and hidden after leaving the login screen as a guest", async ({ page }) => {
  const password = page.getByRole("textbox", { name: "Password" });
  await page.goto("/login");
  await password.fill("Test-1");
  await page.getByRole("button", { name: "Show password" }).click();
  await enterAsGuest(page);

  await page.getByRole("link", { name: "Log in" }).click();
  await expect(password).toBeVisible();
  await expect(password).toHaveAttribute("type", "password");
  await expect(password).toHaveValue("");
});

const demoPopup = (page: Page) => page.getByRole("dialog", { name: "Welcome to the demo" });

// Enters the shared demo account and closes the welcome popup.
async function enterDemo(page: Page) {
  await page.goto("/login");
  await page.getByRole("button", { name: "Try demo" }).click();
  await demoPopup(page).getByRole("button", { name: "Start exploring" }).click();
  await expect(demoPopup(page)).toBeHidden();
}

test("TC-AUTH-023: Try demo opens the whole site without email and password", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Try demo" }).click();
  await expect(page).toHaveURL("/");
  await expect(demoPopup(page)).toContainText("All visitors share this account");
  await demoPopup(page).getByRole("button", { name: "Start exploring" }).click();
  await expect(demoPopup(page)).toBeHidden();

  // The popup is shown once per entry
  await page.reload();
  await expect(page.getByRole("heading", { name: "Search" })).toBeVisible();
  await expect(demoPopup(page)).toBeHidden();

  for (const tab of ["Upload", "Create"]) {
    await page.getByRole("link", { name: tab, exact: true }).click();
    await expect(page).toHaveURL(`/${tab.toLowerCase()}`);
  }
  await page.getByRole("button", { name: "Account" }).click();
  const panel = page.getByRole("dialog", { name: "Account" });
  await expect(panel.getByText("Demo account")).toBeVisible();
  await expect(panel.getByRole("heading", { name: "History" })).toBeVisible();
});

test("TC-AUTH-024: A guest can switch to the demo", async ({ page }) => {
  await page.goto("/login");
  await enterAsGuest(page);
  await page.getByRole("link", { name: "Log in" }).click();
  await expect(page).toHaveURL("/login");
  await enterDemo(page);
  await expect(page.getByRole("link", { name: "Upload" })).toBeVisible();
  await expect(guestPopup(page)).toBeHidden();
});

test("TC-AUTH-025: If the demo does not work, the login screen explains it and still works", async ({ page }) => {
  await page.goto("/login");
  await page.route("**/login", (route) => (route.request().method() === "POST" ? route.abort() : route.continue()));
  await page.getByRole("button", { name: "Try demo" }).click();
  await expect(page.getByText("The demo is not available right now.")).toBeVisible();
  await enterAsGuest(page);
  await expect(page).toHaveURL("/");
});

test("TC-AUTH-026: Log out in the demo does not log out other visitors", async ({ page }) => {
  await enterDemo(page);
  await page.getByRole("button", { name: "Account" }).click();
  const logout = page.waitForRequest("**/auth/v1/logout*");
  await page.getByRole("button", { name: "Log out" }).click();
  expect((await logout).url()).toContain("scope=local");
  await expect(page).toHaveURL("/login");
});

test("TC-AUTH-027: A full demo account explains why a file is not uploaded", async ({ page }) => {
  await enterDemo(page);
  const row = { name: "a.png", kind: "image", format: "png", size_bytes: 1, storage_path: "a", preview_path: null, created_at: "2026-01-01" };
  await page.route("**/rest/v1/files?*owner_id=*", (route) =>
    route.fulfill({
      json: Array.from({ length: 10 }, (_, id) => ({ ...row, id: String(id) })),
      headers: { "Access-Control-Allow-Origin": "*" },
    }),
  );
  await page.getByRole("link", { name: "Upload" }).click();
  await page.getByTestId("file-picker").setInputFiles({
    name: "one-more.png",
    mimeType: "image/png",
    buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64"),
  });
  await expect(page.getByText("The demo account is full: it holds up to 10 files.")).toBeVisible();
});

async function logOut(page: Page) {
  await page.getByRole("button", { name: "Account" }).click();
  await page.getByRole("button", { name: "Log out" }).click();
}

async function typeLogin(page: Page) {
  await page.getByLabel("Email").fill("someone@example.com");
  await page.getByRole("textbox", { name: "Password" }).fill("Test-1");
}

test("TC-AUTH-029: The next user in the same tab does not see the lists of the previous one", async ({ page }) => {
  const tab = (name: string) => page.getByRole("link", { name, exact: true });
  const uploads = page.getByRole("list", { name: "Uploads" });
  const created = page.getByRole("list", { name: "Created files" });
  const searchField = page.getByRole("searchbox", { name: "File name" });

  await logIn(page);
  await searchField.fill("landscape");
  await tab("Upload").click();
  await page.getByTestId("file-picker").setInputFiles("public/test-files/shapes-transparent-800x600.png");
  await expect(uploads.getByText("✓ Uploaded")).toBeVisible();
  await tab("Create").click();
  await page.getByRole("textbox", { name: "Size" }).fill("1");
  await page.getByRole("button", { name: "Create file" }).click();
  await expect(created).toBeVisible();
  await logOut(page);
  await expect(page).toHaveURL("/login");

  // Not logIn(), because it opens /login by its address, and that alone would clear the lists.
  await typeLogin(page);
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(searchField).toHaveValue("");
  await tab("Create").click();
  await expect(page.getByRole("button", { name: "Create file" })).toBeVisible();
  await expect(created).toHaveCount(0);
  await tab("Upload").click();
  await expect(page.getByRole("heading", { name: "Upload" })).toBeVisible();
  await expect(uploads).toHaveCount(0);
});

test("TC-AUTH-030: Log out without internet says that it did not work", async ({ page }) => {
  await logIn(page);
  await page.route("**/auth/v1/logout*", (route) => route.abort());
  await logOut(page);
  await expect(page.getByText("You are still logged in. Check your connection and try again.")).toBeVisible();
  await page.unroute("**/auth/v1/logout*");
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL("/login");
});

for (const button of ["Log in", "Sign up"]) {
  test(`TC-AUTH-031: ${button} without internet shows a clear error`, async ({ page }) => {
    await page.goto(button === "Log in" ? "/login" : "/login?mode=signup");
    await page.route("**/auth/v1/**", (route) => route.abort());
    await typeLogin(page);
    await page.locator("form").getByRole("button", { name: button, exact: true }).click();
    await expect(page.getByText("Could not connect. Check your connection and try again.")).toBeVisible();
  });
}

// Pretends to be Supabase, which sends real letters.
const answer = (page: Page, address: string, status: number, json: object) =>
  page.route(`**/auth/v1/${address}*`, (route) =>
    route.fulfill({ status, json, headers: { "Access-Control-Allow-Origin": "*" } }),
  );

async function logInUnconfirmed(page: Page) {
  await page.goto("/login");
  await answer(page, "token", 400, { code: 400, error_code: "email_not_confirmed", msg: "Email not confirmed" });
  await typeLogin(page);
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page.getByText("Your email is not confirmed yet.")).toBeVisible();
}

const sendAgain = (page: Page) => page.getByRole("button", { name: "Send it again" });
const newLetter = (page: Page) => page.getByText("A new letter is on its way to someone@example.com.");

test("TC-AUTH-034: A lost confirmation letter can be sent again from Log in", async ({ page }) => {
  await logInUnconfirmed(page);
  await answer(page, "resend", 200, {});
  // The letter goes to the address of the failed Log in, even if the field has changed since.
  await page.getByLabel("Email").fill("other@example.com");
  const request = page.waitForRequest((r) => r.url().includes("/auth/v1/resend") && r.method() === "POST");
  await sendAgain(page).click();
  expect((await request).postDataJSON()).toMatchObject({ type: "signup", email: "someone@example.com" });
  expect(decodeURIComponent((await request).url())).toContain("/auth/callback");
  await expect(newLetter(page)).toBeVisible();
  await expect(page.getByText("Your email is not confirmed yet.")).toBeHidden();
});

test("TC-AUTH-035: The confirmation letter can be sent again right after Sign up", async ({ page }) => {
  await page.goto("/login?mode=signup");
  await answer(page, "signup", 200, { id: "1", email: "someone@example.com", identities: [{}] });
  await answer(page, "resend", 200, {});
  await expect(sendAgain(page)).toHaveCount(0);
  await typeLogin(page);
  await page.locator("form").getByRole("button", { name: "Sign up", exact: true }).click();
  await expect(page.getByText("Almost done!")).toBeVisible();
  await sendAgain(page).click();
  await expect(newLetter(page)).toBeVisible();
});

const tooManyLetters = { code: 429, error_code: "over_email_send_rate_limit" };

test("TC-AUTH-036: If the letter was not sent again, the error says so", async ({ page }) => {
  await logInUnconfirmed(page);

  await answer(page, "resend", 429, { ...tooManyLetters, msg: "For security purposes, you can only request this after 42 seconds." });
  await sendAgain(page).click();
  await expect(page.getByText("The letter was not sent: it is too soon after the previous one. Try again in 42 seconds.")).toBeVisible();
  await expect(newLetter(page)).toBeHidden();

  await answer(page, "resend", 429, { ...tooManyLetters, msg: "email rate limit exceeded" });
  await sendAgain(page).click();
  await expect(page.getByText("The letter was not sent: the site has reached its limit of letters for now.")).toBeVisible();
  await expect(newLetter(page)).toBeHidden();

  await page.route("**/auth/v1/resend*", (route) => route.abort());
  await sendAgain(page).click();
  await expect(page.getByText("Could not connect. Check your connection and try again.")).toBeVisible();

  // The user can still try again later.
  await answer(page, "resend", 200, {});
  await sendAgain(page).click();
  await expect(newLetter(page)).toBeVisible();
});

// Supabase sends the visitor here after a click on the link in the letter. This browser did not ask for the letter.
const confirmedLink = "/auth/callback?code=from-another-browser";
const expiredLink = "/auth/callback?error=access_denied&error_code=otp_expired";

test("TC-AUTH-037: The confirmation link opened where another account is logged in explains it", async ({ page }) => {
  await logIn(page);
  await page.goto(confirmedLink);
  const popup = page.getByRole("dialog", { name: "Your email is confirmed" });
  await expect(popup).toContainText(/logged in to another account: .+@example\.com\./);
  await popup.getByRole("button", { name: "OK" }).click();
  await expect(popup).toBeHidden();
  await expect(page).toHaveURL("/");

  // It does not come back after moving around the site or a reload.
  await page.getByRole("link", { name: "Upload" }).click();
  await page.getByRole("link", { name: "Search" }).click();
  await expect(page.getByRole("heading", { name: "Search" })).toBeVisible();
  await expect(popup).toBeHidden();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Search" })).toBeVisible();
  await expect(popup).toBeHidden();

  await page.goto(expiredLink);
  await expect(page.getByRole("dialog", { name: "The confirmation link did not work" })).toBeVisible();
});

test("TC-AUTH-038: The confirmation link opened in another browser asks to log in", async ({ page }) => {
  await page.goto(confirmedLink);
  await expect(page.getByText("Your email is confirmed. Log in with your email and password.")).toBeVisible();
  await page.goto(expiredLink);
  await expect(page.getByText("The confirmation link is invalid or expired.")).toBeVisible();
});

test("TC-AUTH-032: Continue as guest cannot be clicked while the login is in progress", async ({ page }) => {
  await page.goto("/login");
  let answer = () => {};
  const waiting = new Promise<void>((resolve) => (answer = resolve));
  await page.route("**/auth/v1/token*", async (route) => {
    await waiting;
    await route.continue();
  });
  await typeLogin(page);
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page.getByRole("button", { name: "Continue as guest" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Try demo" })).toBeDisabled();
  answer();
  await expect(page.getByRole("heading", { name: "Search" })).toBeVisible();
  await expect(guestPopup(page)).toBeHidden();
});

for (const { width, height, lowest } of [
  { width: 390, height: 650, lowest: "Only search and download." },
  { width: 375, height: 550, lowest: "Log in" },
]) {
  test(`TC-AUTH-033: Log in form is seen on a phone without scrolling (${width} x ${height})`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/login");
    const last = lowest === "Log in" ? page.getByRole("button", { name: lowest }) : page.getByText(lowest);
    await expect(page.getByRole("button", { name: "Try demo" })).toBeVisible();
    await expect(page.getByTestId("login-logo")).toBeInViewport({ ratio: 1 });
    await expect(last).toBeInViewport({ ratio: 1 });
    // iPhone zooms the page in when the text of a tapped field is smaller than 16 px.
    await expect(page.getByLabel("Email")).toHaveCSS("font-size", "16px");
    await expect(page.getByRole("textbox", { name: "Password" })).toHaveCSS("font-size", "16px");
  });
}

for (const { width, height, logoWidth } of [
  { width: 1536, height: 730, logoWidth: 108 }, // a 14-inch laptop
  { width: 1366, height: 625, logoWidth: 84 }, // a small laptop
  { width: 1920, height: 950, logoWidth: 180 }, // a big monitor keeps the large logo
]) {
  test(`TC-AUTH-039: Log in and Sign up forms are seen on a computer without scrolling (${width} x ${height})`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const address of ["/login", "/login?mode=signup"]) {
      await page.goto(address);
      await expect(page.getByRole("button", { name: "Try demo" })).toBeVisible();
      await expect(page.getByTestId("login-logo")).toBeInViewport({ ratio: 1 });
      await expect(page.getByTestId("login-logo").locator("svg")).toHaveCSS("width", `${logoWidth}px`);
      await expect(page.getByText("Only search and download.")).toBeInViewport({ ratio: 1 });
      const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
      expect(pageHeight).toBeLessThanOrEqual(height); // no scroll bar
    }
  });
}
