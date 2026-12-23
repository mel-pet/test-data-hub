import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { test, expect, type Locator, type Page } from "@playwright/test";
import { TEST_FILES } from "../../src/lib/files/catalog";
import { logIn } from "./logIn";

// Test cases: test-cases/upload.md, test-cases/account.md
// Supabase is replaced by tests/mock-supabase.mjs, so nothing is saved in the real one.

const MB = 1024 * 1024;
const stored = (name: string) => readFile(`public/test-files/${name}`);
const uploads = (page: Page) => page.getByRole("list", { name: "Uploads" }).getByRole("listitem");
const results = (page: Page) => page.getByRole("list", { name: "Files", exact: true }).getByRole("listitem");
const ownFiles = (page: Page) => page.getByRole("list", { name: "Your files" }).getByRole("listitem");
const history = (page: Page) => page.getByRole("list", { name: "History" }).getByRole("listitem");
// Tests run at the same time and see each other's uploads, so every file gets its own name.
const unique = (ending: string) => `test-${randomUUID().slice(0, 8)}${ending}`;

async function openUpload(page: Page) {
  await logIn(page);
  await page.getByRole("link", { name: "Upload", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Upload" })).toBeVisible();
}

const choose = (page: Page, name: string, buffer: Buffer) =>
  page.getByTestId("file-picker").setInputFiles({ name, mimeType: "", buffer });

async function uploadPicture(page: Page) {
  const name = unique(".png");
  await choose(page, name, await stored("shapes-transparent-800x600.png"));
  await expect(uploads(page).filter({ hasText: name })).toContainText("✓ Uploaded");
  return name;
}

async function enterAsGuest(page: Page, baseURL: string) {
  await page.context().clearCookies();
  await page.context().addCookies([{ name: "tdh_guest", value: "1", url: baseURL }]);
  await page.goto("/");
}

test("TC-UPL-001: All 9 types are accepted and recognised", async ({ page }) => {
  await openUpload(page);
  for (const file of TEST_FILES.filter((file) => !file.generated)) {
    const name = unique(`.${file.format}`);
    await choose(page, name, await stored(file.name));
    const row = uploads(page).filter({ hasText: name });
    await expect(row).toContainText(`· ${file.format.toUpperCase()} ·`);
    await expect(row).toContainText("✓ Uploaded", { timeout: 20_000 });
  }
});

test("TC-UPL-002: Files dropped on the zone are uploaded", async ({ page }) => {
  await openUpload(page);
  const names = [unique(".gif"), unique(".gif")];
  const content = [...(await stored("bouncing-ball.gif"))];
  const data = await page.evaluateHandle(
    ({ names, content }) => {
      const transfer = new DataTransfer();
      for (const name of names) transfer.items.add(new File([new Uint8Array(content)], name));
      return transfer;
    },
    { names, content },
  );
  await page.getByRole("button", { name: "Drop files here" }).dispatchEvent("drop", { dataTransfer: data });
  for (const name of names) await expect(uploads(page).filter({ hasText: name })).toContainText("✓ Uploaded");
});

test("TC-UPL-003: Other types are rejected, even with a changed name", async ({ page }) => {
  await openUpload(page);
  await choose(page, "document.jpg", Buffer.from("%PDF-1.7 not a picture"));
  await expect(uploads(page)).toContainText("Not uploaded");
  await expect(uploads(page).getByRole("alert")).toContainText("This type is not supported");
  await choose(page, "empty.png", Buffer.alloc(0));
  await expect(uploads(page).first().getByRole("alert")).toContainText("This file is empty");
});

test("TC-UPL-004: Size limit is 50 MB, exactly 50 MB is allowed", async ({ page }) => {
  test.setTimeout(90_000);
  await openUpload(page);
  // Playwright passes at most 50 MB this way, so the big files are made in the browser.
  const add = (name: string, size: number) =>
    page.evaluate(
      ({ name, size }) => {
        const content = new Uint8Array(size);
        content.set([0xff, 0xd8, 0xff, 0xe0]);
        const transfer = new DataTransfer();
        transfer.items.add(new File([content], name));
        const input = document.querySelector<HTMLInputElement>("[data-testid=file-picker]")!;
        input.files = transfer.files;
        input.dispatchEvent(new Event("change", { bubbles: true }));
      },
      { name, size },
    );
  await add("over.jpg", 50 * MB + 1);
  await expect(uploads(page).getByRole("alert")).toContainText("The limit is 50 MB");
  const name = unique(".jpg");
  await add(name, 50 * MB);
  await expect(uploads(page).filter({ hasText: name })).toContainText("✓ Uploaded", { timeout: 60_000 });
});

test("TC-UPL-005: A wrong ending in the name is corrected", async ({ page }) => {
  await openUpload(page);
  const name = unique("");
  await choose(page, `${name}.png`, await stored("landscape-1920x1080.jpg"));
  await expect(uploads(page).getByText(`${name}.jpg`, { exact: true })).toBeVisible();
  await expect(uploads(page)).toContainText(`Renamed from ${name}.png`);
});

test("TC-UPL-006: After a failure, Try again finishes the upload", async ({ page }) => {
  await openUpload(page);
  await page.route("**/rest/v1/files*", (route) => route.abort());
  const name = unique(".wav");
  await choose(page, name, await stored("melody.wav"));
  // supabase-js may repeat a failed request by itself first.
  await expect(uploads(page).getByRole("alert")).toContainText("The file was not uploaded", { timeout: 20_000 });
  await page.unroute("**/rest/v1/files*");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(uploads(page)).toContainText("✓ Uploaded");
  await expect(uploads(page).getByRole("alert")).toHaveCount(0);
});

test("TC-UPL-007: A guest finds, sees and downloads an uploaded file", async ({ page, baseURL }) => {
  await openUpload(page);
  const name = await uploadPicture(page);

  await enterAsGuest(page, baseURL!);
  await page.getByRole("searchbox", { name: "File name" }).fill(name);
  await expect(results(page)).toHaveCount(1);
  await expect(results(page)).toContainText("Image · PNG");
  await expect(results(page).locator("img")).not.toHaveJSProperty("naturalWidth", 0);

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: `Download ${name}` }).click(),
  ]);
  expect(download.suggestedFilename()).toBe(name);
  const original = await stored("shapes-transparent-800x600.png");
  expect((await readFile(await download.path())).equals(original)).toBe(true);
});

test("TC-UPL-009: An uploaded file can be viewed on the Upload page", async ({ page }) => {
  await openUpload(page);
  // The preview must come from the device, not from the server.
  await page.route("**/storage/v1/object/public/**", (route) => route.abort());
  const names = { image: unique(".png"), video: unique(".webm"), audio: unique(".wav") };
  await choose(page, names.image, await stored("shapes-transparent-800x600.png"));
  await choose(page, names.video, await stored("test-pattern-360p.webm"));
  await choose(page, names.audio, await stored("melody.wav"));

  for (const name of [names.image, names.video]) {
    const picture = uploads(page).filter({ hasText: name }).locator("img");
    await expect(picture).not.toHaveJSProperty("naturalWidth", 0);
  }
  await expect(uploads(page).filter({ hasText: names.audio }).locator("img")).toHaveCount(0);

  await page.getByRole("button", { name: `View ${names.image}` }).click();
  await expect(page.getByRole("dialog").getByRole("img", { name: names.image })).not.toHaveJSProperty("naturalWidth", 0);
  await page.keyboard.press("Escape");

  for (const name of [names.video, names.audio]) {
    await page.getByRole("button", { name: `Play ${name}` }).click();
    const player = page.getByRole("dialog").locator("video, audio");
    await expect
      .poll(() => player.evaluate((element: HTMLMediaElement) => element.currentTime))
      .toBeGreaterThan(0);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }

  // An animated GIF moves: the row, the big view and Search look different a moment later.
  await page.unroute("**/storage/v1/object/public/**");
  const gif = unique(".gif");
  await choose(page, gif, await stored("bouncing-ball.gif"));
  const expectMoving = async (picture: Locator) => {
    await expect(picture).not.toHaveJSProperty("naturalWidth", 0);
    const before = await picture.screenshot();
    await expect.poll(async () => (await picture.screenshot()).equals(before)).toBe(false);
  };
  const row = uploads(page).filter({ hasText: gif });
  await expect(row).toContainText("✓ Uploaded");
  await expectMoving(row.locator("img"));
  await page.getByRole("button", { name: `View ${gif}` }).click();
  await expectMoving(page.getByRole("dialog").getByRole("img", { name: gif }));
  await page.keyboard.press("Escape");
  await page.getByRole("navigation").getByRole("link", { name: "Search" }).click();
  await expectMoving(results(page).filter({ hasText: gif }).locator("img"));
});

test("TC-UPL-010: An uploaded file can be deleted on the Upload page", async ({ page }) => {
  await openUpload(page);
  const kept = await uploadPicture(page);
  const name = await uploadPicture(page);
  const row = uploads(page).filter({ hasText: name });

  await row.getByRole("button", { name: `Delete ${name}` }).click();
  await expect(row).toContainText("Delete this file for everyone?");
  await row.getByRole("button", { name: "Cancel" }).click();
  await expect(row).toContainText("✓ Uploaded");

  await page.route("**/storage/v1/object/files", (route) => route.abort());
  await row.getByRole("button", { name: `Delete ${name}` }).click();
  await row.getByRole("button", { name: "Yes, delete" }).click();
  await expect(row.getByRole("alert")).toContainText("could not be deleted");
  await page.unroute("**/storage/v1/object/files");

  await row.getByRole("button", { name: `Delete ${name}` }).click();
  await row.getByRole("button", { name: "Yes, delete" }).click();
  await expect(row).toHaveCount(0);
  await expect(uploads(page)).toHaveCount(1);

  await page.getByRole("navigation").getByRole("link", { name: "Search" }).click();
  await expect(results(page).filter({ hasText: kept })).toHaveCount(1);
  await expect(results(page).filter({ hasText: name })).toHaveCount(0);
  await page.getByRole("button", { name: "Account" }).click();
  await expect(ownFiles(page)).toHaveCount(1);
  await expect(history(page).filter({ hasText: name })).toHaveCount(1);
  await page.keyboard.press("Escape");

  // Deleted in the account panel over the Upload page: it leaves the Upload list as well.
  await page.getByRole("link", { name: "Upload", exact: true }).click();
  await expect(uploads(page)).toHaveCount(1);
  await page.getByRole("button", { name: "Account" }).click();
  await ownFiles(page).getByRole("button", { name: `Delete ${kept}` }).click();
  await page.getByRole("button", { name: "Yes, delete" }).click();
  await page.keyboard.press("Escape");
  await expect(uploads(page)).toHaveCount(0);
});

test("TC-UPL-011: Uploaded files are visible under the zone on a laptop", async ({ page }) => {
  await page.setViewportSize({ width: 1536, height: 730 }); // a 14-inch laptop with the browser's own bars
  await openUpload(page);
  const audio = (await page.getByText("Audio: MP3, WAV, OGG").boundingBox())!;
  const limit = (await page.getByText("Up to 50 MB each").boundingBox())!;
  expect(limit.y).toBeGreaterThan(audio.y + audio.height);

  const names = [await uploadPicture(page), await uploadPicture(page)];
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  for (const name of names) {
    await expect(uploads(page).filter({ hasText: name })).toBeInViewport({ ratio: 1 });
  }
});

test("TC-ACC-001: Your files lists only own files, and they can be deleted", async ({ page, browser, baseURL }) => {
  await openUpload(page);
  const name = await uploadPicture(page);

  const other = await (await browser.newContext({ baseURL })).newPage();
  await logIn(other);
  await other.getByRole("button", { name: "Account" }).click();
  await expect(other.getByText("Files you upload or create will appear here.")).toBeVisible();
  await other.close();

  await page.getByRole("navigation").getByRole("link", { name: "Search" }).click();
  const found = results(page).filter({ hasText: name });
  await expect(found).toHaveCount(1);

  await page.getByRole("button", { name: "Account" }).click();
  await expect(ownFiles(page)).toHaveCount(1);
  await page.getByRole("button", { name: `Delete ${name}` }).click();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(ownFiles(page)).toHaveCount(1);
  await page.getByRole("button", { name: `Delete ${name}` }).click();
  await page.getByRole("button", { name: "Yes, delete" }).click();
  await expect(page.getByText("Files you upload or create will appear here.")).toBeVisible();
  await expect(history(page).filter({ hasText: name })).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(found).toHaveCount(0);
});

test("TC-ACC-002: History shows uploads and downloads, newest first", async ({ page }) => {
  await openUpload(page);
  const name = await uploadPicture(page);
  await page.getByRole("navigation").getByRole("link", { name: "Search" }).click();
  await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Download melody.ogg" }).click(),
  ]);

  await page.getByRole("button", { name: "Account" }).click();
  await expect(history(page)).toHaveCount(2);
  await expect(history(page).nth(0)).toContainText("melody.ogg");
  await expect(history(page).nth(0)).toContainText("Downloaded · Audio · OGG");
  await expect(history(page).nth(1)).toContainText(name);
  await expect(history(page).nth(1)).toContainText("Uploaded · Image · PNG");
  await expect(history(page).nth(1)).toContainText(/\d{1,2} \w+ \d{4}, \d{2}:\d{2}/);
});

test("TC-ACC-003: Clear history deletes all own history, and the files stay", async ({ page }) => {
  await openUpload(page);
  const account = page.getByRole("button", { name: "Account" });
  const clear = page.getByRole("button", { name: "Clear history" });
  const empty = page.getByText("Files you upload, download or create will appear here.");
  await account.click();
  await expect(empty).toBeVisible();
  await expect(clear).toHaveCount(0);
  await page.keyboard.press("Escape");

  await uploadPicture(page);
  await account.click();
  await clear.click();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(history(page)).toHaveCount(1);
  await clear.click();
  await page.getByRole("button", { name: "Yes, clear" }).click();
  await expect(empty).toBeVisible();
  await expect(clear).toHaveCount(0);
  await expect(ownFiles(page)).toHaveCount(1);

  await page.reload();
  await account.click();
  await expect(ownFiles(page)).toHaveCount(1);
  await expect(empty).toBeVisible();
});

test("TC-ACC-004: A failed Clear history shows an error and keeps the list", async ({ page }) => {
  await openUpload(page);
  await uploadPicture(page);
  await page.getByRole("button", { name: "Account" }).click();
  const clear = async () => {
    await page.getByRole("button", { name: "Clear history" }).click();
    await page.getByRole("button", { name: "Yes, clear" }).click();
  };
  await page.route("**/rest/v1/history*", (route) => route.abort());
  await clear();
  await expect(page.getByText("The history could not be cleared.")).toBeVisible({ timeout: 20_000 });
  await expect(history(page)).toHaveCount(1);
  await page.unroute("**/rest/v1/history*");
  await clear();
  await expect(page.getByText("Files you upload, download or create will appear here.")).toBeVisible();
});

for (const width of [320, 375]) {
  test(`TC-UPL-008: Upload page and account panel fit on a phone screen (${width} px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await openUpload(page);
    await uploadPicture(page);
    const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(pageWidth).toBeLessThanOrEqual(width);

    await page.getByRole("button", { name: "Account" }).click();
    const button = ownFiles(page).getByRole("button", { name: /^Delete test-/ });
    // Wait until the panel has finished sliding in.
    await expect
      .poll(async () => {
        const box = await button.boundingBox();
        return box ? box.x + box.width : Infinity;
      })
      .toBeLessThanOrEqual(width);
  });
}
