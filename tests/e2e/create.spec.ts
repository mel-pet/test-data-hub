import { readFile } from "node:fs/promises";
import { test, expect, type Page } from "@playwright/test";
import { FILE_KINDS, KIND_LABELS, type FileKind } from "../../src/lib/fileTypes";
import { enlarge } from "../../src/lib/files/enlarge";
import { logIn } from "./logIn";

// Test cases: test-cases/create.md

const MB = 1024 * 1024;
const created = (page: Page) => page.getByRole("list", { name: "Created files" }).getByRole("listitem");
const ownFiles = (page: Page) => page.getByRole("list", { name: "Your files" }).getByRole("listitem");
const problem = (page: Page) => page.locator("form").getByRole("alert");

async function openCreate(page: Page) {
  await logIn(page);
  await page.getByRole("link", { name: "Create", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Create your file" })).toBeVisible();
}

type Choice = { format?: string; type?: string; size?: string; unit?: "KB" | "MB"; width?: string; height?: string };

async function create(page: Page, { format, type, size, unit, width, height }: Choice) {
  if (format) await page.getByRole("radio", { name: format }).check();
  if (type) await page.getByRole("radio", { name: type }).check();
  if (size !== undefined) await page.getByRole("textbox", { name: "Size" }).fill(size);
  if (unit) await page.getByLabel("Size unit").selectOption(unit);
  if (width !== undefined) await page.getByLabel("Width, px").fill(width);
  if (height !== undefined) await page.getByLabel("Height, px").fill(height);
  await page.getByRole("button", { name: "Create file" }).click();
}

async function download(page: Page, name: string) {
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: `Download ${name}`, exact: true }).click(),
  ]);
  expect(file.suggestedFilename()).toBe(name);
  return readFile(await file.path());
}

for (const kind of Object.keys(FILE_KINDS) as FileKind[]) {
  for (const format of FILE_KINDS[kind]) {
    test(`TC-CRT-001: ${format.toUpperCase()} has the exact size and opens`, async ({ page }) => {
      await openCreate(page);
      await create(page, { format: KIND_LABELS[kind], type: format.toUpperCase(), size: "2" });
      const name = kind === "image" ? `image-1920x1080-2mb.${format}` : `${kind}-2mb.${format}`;
      const row = created(page).filter({ hasText: name });
      await expect(row).toContainText(`${KIND_LABELS[kind]} · ${format.toUpperCase()}`);
      await expect(row).toContainText("2 MB");
      expect((await download(page, name)).length).toBe(2 * MB);

      await page.getByRole("button", { name: `${kind === "image" ? "View" : "Play"} ${name}` }).click();
      const dialog = page.getByRole("dialog", { name });
      if (kind === "image") {
        await expect(dialog.getByRole("img")).toHaveJSProperty("naturalWidth", 1920);
        return;
      }
      // H.264 videos play only in browsers that have that codec; plain Chromium may not.
      const canPlay = await page.evaluate(
        () => document.createElement("video").canPlayType('video/mp4; codecs="avc1.64001f"') !== "",
      );
      if (!canPlay && ["mp4", "mov"].includes(format)) return;
      await expect
        .poll(() => dialog.locator("video, audio").evaluate((player: HTMLMediaElement) => player.currentTime))
        .toBeGreaterThan(0);
    });
  }
}

test("TC-CRT-001: Every size can be reached exactly, byte by byte", async () => {
  for (const file of ["melody.ogg", "bouncing-ball.gif", "shapes-transparent-800x600.png"]) {
    const source = new Uint8Array(await readFile(`public/test-files/${file}`));
    const format = file.split(".").pop() as "ogg" | "gif" | "png";
    for (let extra = 64; extra < 700; extra++) {
      expect(enlarge(source, format, source.length + extra).length).toBe(source.length + extra);
    }
  }
});

test("TC-CRT-002: An image has the chosen width and height, a GIF moves", async ({ page }) => {
  await openCreate(page);
  await create(page, { type: "PNG", size: "1", width: "300", height: "700" });
  const picture = created(page).locator("img");
  await expect(picture).toHaveJSProperty("naturalWidth", 300);
  await expect(picture).toHaveJSProperty("naturalHeight", 700);

  await create(page, { type: "GIF" });
  const gif = await download(page, "image-300x700-1mb.gif");
  // Each frame starts with a block that says how long to show it.
  expect(gif.toString("latin1").split("\x21\xf9\x04").length - 1).toBe(12);
});

test("TC-CRT-003: Limits of size", async ({ page }) => {
  await openCreate(page);
  for (const size of ["50.1", "0", "-1", "abc", ""]) {
    await create(page, { size });
    await expect(problem(page)).toHaveText("Enter a size up to 50 MB.");
    await expect(page.getByRole("textbox", { name: "Size" })).toBeFocused();
  }
  await create(page, { format: "Video", size: "100", unit: "KB" });
  await expect(problem(page)).toHaveText("Enter a size from 927 KB to 50 MB.");
  await expect(created(page)).toHaveCount(0);

  await create(page, { format: "Image", size: "50", unit: "MB" });
  await expect(problem(page)).toHaveCount(0);
  expect((await download(page, "image-1920x1080-50mb.jpg")).length).toBe(50 * MB);
});

test("TC-CRT-004: Limits of width and height", async ({ page }) => {
  await openCreate(page);
  for (const width of ["4097", "0", "10.5", ""]) {
    await create(page, { width });
    await expect(problem(page)).toContainText("Enter a width from 1 to 4096 pixels");
  }
  await create(page, { width: "100", height: "4097" });
  await expect(problem(page)).toContainText("Enter a height from 1 to 4096 pixels");
  await expect(created(page)).toHaveCount(0);

  for (const type of ["JPG", "PNG", "GIF"]) {
    await create(page, { type, size: "1", width: "4096", height: "1" });
    const picture = created(page).filter({ hasText: `4096x1-1mb.${type.toLowerCase()}` }).locator("img");
    await expect(picture).toHaveJSProperty("naturalWidth", 4096);
  }
});

test("TC-CRT-005: A size that is too small for the picture", async ({ page }) => {
  await openCreate(page);
  await create(page, { type: "PNG", size: "1", unit: "KB", width: "4096", height: "4096" });
  await expect(problem(page)).toContainText(/A 4096 × 4096 PNG weighs at least \d+ KB\./, { timeout: 20_000 });
  await expect(created(page)).toHaveCount(0);
});

test("TC-CRT-006: A fraction with a dot or a comma", async ({ page }) => {
  await openCreate(page);
  for (const [i, size] of ["1,5", "1.5"].entries()) {
    await create(page, { size });
    await expect(created(page)).toHaveCount(i + 1);
    await expect(created(page).first()).toContainText("image-1920x1080-1.5mb.jpg");
    await expect(created(page).first()).toContainText("1.5 MB");
  }
});

test("TC-CRT-007: A created file is in History, but not in Search", async ({ page }) => {
  await openCreate(page);
  await create(page, { format: "Audio", type: "MP3", size: "1.25" });
  await download(page, "audio-1.25mb.mp3");

  await page.getByRole("button", { name: "Account" }).click();
  const history = page.getByRole("list", { name: "History" }).getByRole("listitem");
  await expect(history).toHaveCount(1);
  await expect(history).toContainText("audio-1.25mb.mp3");
  await expect(history).toContainText("Created · Audio · MP3");
  await page.keyboard.press("Escape");

  await page.getByRole("link", { name: "Search", exact: true }).click();
  await expect(page.getByRole("list", { name: "Files", exact: true })).toContainText("melody.ogg");
  await expect(page.getByRole("list", { name: "Files", exact: true })).not.toContainText("audio-1.25mb.mp3");

  await page.getByRole("link", { name: "Create", exact: true }).click();
  expect((await download(page, "audio-1.25mb.mp3")).length).toBe(1.25 * MB);
});

test("TC-CRT-008: A guest cannot create files", async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: "tdh_guest", value: "1", url: baseURL! }]);
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Search", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Create", exact: true })).toHaveCount(0);
  await page.goto("/create");
  await expect(page).toHaveURL("/login");
});

for (const width of [320, 375]) {
  test(`TC-CRT-009: Create page fits on a phone screen (${width} px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await openCreate(page);
    await create(page, { size: "1" });
    await expect(created(page)).toHaveCount(1);
    const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(pageWidth).toBeLessThanOrEqual(width);
    for (const name of ["Search", "Upload", "Create"]) {
      const box = (await page.getByRole("link", { name, exact: true }).boundingBox())!;
      expect(box.height, `${name}: one line`).toBeLessThan(50);
    }
    const account = (await page.getByRole("button", { name: "Account" }).boundingBox())!;
    expect(account.x + account.width).toBeLessThanOrEqual(width);
  });
}

test("TC-CRT-010: A created file can be deleted", async ({ page }) => {
  await openCreate(page);
  await create(page, { size: "1" });
  await expect(created(page)).toHaveCount(1);
  await create(page, { type: "GIF" });
  await expect(created(page)).toHaveCount(2);

  await page.getByRole("button", { name: "Delete image-1920x1080-1mb.jpg" }).click();
  await expect(created(page).getByText("Delete this file?")).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(created(page)).toHaveCount(2);
  await page.getByRole("button", { name: "Delete image-1920x1080-1mb.jpg" }).click();
  await page.getByRole("button", { name: "Yes, delete" }).click();
  await expect(created(page)).toHaveCount(1);
  await expect(page.getByText("image-1920x1080-1mb.jpg is deleted.")).toBeFocused();
  expect((await download(page, "image-1920x1080-1mb.gif")).length).toBe(MB);

  await page.getByRole("button", { name: "Delete image-1920x1080-1mb.gif" }).click();
  await page.getByRole("button", { name: "Yes, delete" }).click();
  await expect(created(page)).toHaveCount(0);

  await page.getByRole("button", { name: "Account" }).click();
  await expect(page.getByRole("list", { name: "History" }).getByRole("listitem")).toHaveCount(2);
  await expect(page.getByText("Files you upload or create will appear here.")).toBeVisible();
});

test("TC-CRT-011: Arrows make a number bigger or smaller", async ({ page }) => {
  await openCreate(page);
  const field = (name: string) => page.getByRole("textbox", { name });
  const arrow = (name: string) => page.getByRole("button", { name, exact: true });

  for (const [name, start] of [["Size", 5], ["Width", 1920], ["Height", 1080]] as const) {
    await arrow(`Increase ${name.toLowerCase()}`).click();
    await expect(field(name)).toHaveValue(String(start + 1));
    await arrow(`Decrease ${name.toLowerCase()}`).click();
    await arrow(`Decrease ${name.toLowerCase()}`).click();
    await expect(field(name)).toHaveValue(String(start - 1));
    await field(name).press("ArrowUp");
    await expect(field(name)).toHaveValue(String(start));
    await field(name).press("ArrowDown");
    await expect(field(name)).toHaveValue(String(start - 1));
  }

  // Holding
  await arrow("Increase width").hover();
  await page.mouse.down();
  await expect.poll(async () => Number(await field("Width").inputValue())).toBeGreaterThan(1960);
  await page.mouse.up();
  const width = await field("Width").inputValue();
  await page.waitForTimeout(500);
  await expect(field("Width")).toHaveValue(width);

  // Limits
  const limits = [["Size", "1", "50"], ["Width", "1", "4096"], ["Height", "1", "4096"]];
  for (const [name, min, max] of limits) {
    await field(name).fill(max);
    await arrow(`Increase ${name.toLowerCase()}`).click();
    await expect(field(name)).toHaveValue(max);
    await field(name).fill(min);
    await arrow(`Decrease ${name.toLowerCase()}`).click();
    await expect(field(name)).toHaveValue(min);
  }

  await field("Size").fill("1,5");
  await arrow("Increase size").click();
  await expect(field("Size")).toHaveValue("2.5");

  // The smallest MP4 is 927 KB.
  await page.getByRole("radio", { name: "Video" }).check();
  await page.getByLabel("Size unit").selectOption("KB");
  await field("Size").fill("928");
  await arrow("Decrease size").click();
  await arrow("Decrease size").click();
  await expect(field("Size")).toHaveValue("927");
});

test("TC-CRT-012: Created files are in Your files", async ({ page, browser }) => {
  await openCreate(page);
  await create(page, { type: "PNG", size: "1.5", width: "300", height: "700" });
  await expect(created(page)).toHaveCount(1);
  const original = await download(page, "image-300x700-1.5mb.png");
  await create(page, { format: "Audio", type: "MP3", size: "200", unit: "KB" });
  await expect(created(page)).toHaveCount(2);

  await page.reload();
  await expect(created(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Account" }).click();
  await expect(ownFiles(page)).toHaveCount(2);
  await expect(ownFiles(page).nth(0)).toContainText("audio-200kb.mp3");
  await expect(ownFiles(page).nth(0)).toContainText("Created · Audio · MP3 · 200 KB");
  await expect(ownFiles(page).nth(1)).toContainText("Created · Image · PNG · 1.5 MB");
  const again = await download(page, "image-300x700-1.5mb.png");
  expect(again.equals(original)).toBe(true);
  expect((await download(page, "audio-200kb.mp3")).length).toBe(200 * 1024);

  const other = await browser.newPage();
  await logIn(other);
  await other.getByRole("button", { name: "Account" }).click();
  await expect(other.getByText("Files you upload or create will appear here.")).toBeVisible();
  await other.close();
});

test("TC-CRT-013: A created file is deleted in Your files", async ({ page }) => {
  await openCreate(page);
  await create(page, { size: "1" });
  await expect(created(page)).toHaveCount(1);
  await page.getByRole("link", { name: "Search", exact: true }).click();
  await page.getByRole("button", { name: "Account" }).click();
  await ownFiles(page).getByRole("button", { name: /^Delete image/ }).click();
  await page.getByRole("button", { name: "Yes, delete" }).click();
  await expect(page.getByText("Files you upload or create will appear here.")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Create", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Create your file" })).toBeVisible();
  await expect(created(page)).toHaveCount(0);
});

test("TC-CRT-014: A created file that could not be added to Your files", async ({ page }) => {
  await openCreate(page);
  await page.route("**/rest/v1/created_files*", (route) => route.abort());
  await create(page, { size: "1" });
  await expect(page.getByText("could not be added to Your files")).toBeVisible();
  expect((await download(page, "image-1920x1080-1mb.jpg")).length).toBe(MB);

  const remove = page.getByRole("button", { name: "Delete image-1920x1080-1mb.jpg" });
  await remove.click();
  await page.getByRole("button", { name: "Yes, delete" }).click();
  await expect(page.getByText("could not be deleted")).toBeVisible();
  await expect(created(page)).toHaveCount(1);
  await page.unroute("**/rest/v1/created_files*");
  await remove.click();
  await page.getByRole("button", { name: "Yes, delete" }).click();
  await expect(created(page)).toHaveCount(0);
});

for (const width of [320, 375, 1280]) {
  test(`TC-CRT-015: Buttons in Your files stand in one column on the right (${width} px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await logIn(page);
    await page.getByRole("link", { name: "Upload", exact: true }).click();
    await page.getByTestId("file-picker").setInputFiles("public/test-files/bouncing-ball.gif");
    await expect(page.getByText("✓ Uploaded")).toBeVisible();
    await page.getByRole("link", { name: "Create", exact: true }).click();
    await create(page, { size: "1" });
    await expect(created(page)).toHaveCount(1);

    await page.getByRole("button", { name: "Account" }).click();
    await expect(ownFiles(page)).toHaveCount(2);
    await page.waitForTimeout(500); // the panel slides in
    const buttons = await ownFiles(page).getByRole("button").all();
    expect(buttons.length).toBe(3);
    const row = (await ownFiles(page).first().boundingBox())!;
    for (const button of buttons) {
      const box = (await button.boundingBox())!;
      expect(box.x + box.width).toBeCloseTo(row.x + row.width, 0);
      expect(box.width).toBeCloseTo(92, 0);
    }
  });
}
