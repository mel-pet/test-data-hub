import { readFile } from "node:fs/promises";
import { devices, expect, test, type Page } from "@playwright/test";
import { TEST_FILES } from "../../src/lib/files/catalog";

// Test cases: test-cases/search.md

const rows = (page: Page) => page.getByRole("list", { name: "Files" }).getByRole("listitem");
const filter = (page: Page, name: string) => page.getByRole("button", { name: `${name}:` });
const options = (page: Page, name: string) => page.getByRole("group", { name });
const nameField = (page: Page) => page.getByRole("searchbox", { name: "File name" });

async function tick(page: Page, name: string, option: string) {
  await filter(page, name).click();
  await options(page, name).getByLabel(option, { exact: true }).check();
  await page.keyboard.press("Escape");
  await expect(options(page, name)).toBeHidden();
}

async function untick(page: Page, name: string, option: string) {
  await filter(page, name).click();
  await options(page, name).getByLabel(option, { exact: true }).uncheck();
  await page.keyboard.press("Escape");
  await expect(options(page, name)).toBeHidden();
}

async function expectFiles(page: Page, names: string[]) {
  await expect(rows(page)).toHaveCount(names.length);
  for (const name of names) await expect(rows(page).filter({ hasText: name })).toHaveCount(1);
}

test.beforeEach(async ({ context, page, baseURL }) => {
  await context.addCookies([{ name: "tdh_guest", value: "1", url: baseURL! }]);
  // Only the site's own files here; files uploaded by users are checked in upload.spec.ts.
  await page.route("**/rest/v1/files*", (route) => route.fulfill({ json: [] }));
  await page.goto("/");
});

test("TC-SRCH-001: All files are listed at first", async ({ page }) => {
  await expect(rows(page)).toHaveCount(15);
  const labels = {
    Image: ["JPG", "PNG", "GIF"],
    Video: ["MP4", "WEBM", "MOV"],
    Audio: ["MP3", "WAV", "OGG"],
  };
  for (const [kind, types] of Object.entries(labels)) {
    for (const type of types) {
      const name = new RegExp(`\\.${type}$`, "i");
      const row = rows(page).filter({ has: page.getByText(name) }).first();
      await expect(row.getByText(`${kind} · ${type}`, { exact: true })).toBeVisible();
    }
  }
  for (const row of await rows(page).all()) {
    await expect(row.getByText(/^[\d.]+ (KB|MB)$/)).toBeVisible();
    await expect(row.getByRole("button", { name: /^Download / })).toBeVisible();
  }
});

test("TC-SRCH-002: Search by name", async ({ page }) => {
  await nameField(page).fill("MELODY");
  await expectFiles(page, ["melody.wav", "melody-10mb.wav", "melody.ogg"]);
  await nameField(page).fill("landscape 5mb");
  await expectFiles(page, ["landscape-5mb.jpg"]);

  // "ї" of the file name is stored as two characters, the typed one is one character.
  const file = { id: "1", name: "їжак.png".normalize("NFD"), kind: "image", format: "png", size_bytes: 1024, storage_path: "a/1.png", preview_path: null, created_at: "2026-12-23T10:00:00Z" };
  await page.route("**/rest/v1/files*", (route) => route.fulfill({ json: [file] }));
  await page.reload();
  await nameField(page).fill("їжак".normalize("NFC"));
  await expect(rows(page)).toHaveCount(1);
});

test("TC-SRCH-003: Format filter limits the Type list", async ({ page }) => {
  const types = options(page, "Type");
  await filter(page, "Type").click();
  await expect(types.getByRole("checkbox")).toHaveCount(9);
  const groups = { Image: ["JPG", "PNG", "GIF"], Video: ["MP4", "WEBM", "MOV"], Audio: ["MP3", "WAV", "OGG"] };
  for (const [heading, names] of Object.entries(groups)) {
    await expect(types.getByText(heading, { exact: true })).toBeVisible();
    await expect(types.getByRole("group", { name: heading }).locator("label")).toHaveText(names);
  }
  await types.getByLabel("PNG").check();
  await types.getByLabel("MP4").check();
  await expect(rows(page)).toHaveCount(4);

  await types.getByLabel("PNG").uncheck();
  await types.getByLabel("MP4").uncheck();

  await tick(page, "Format", "Image");
  await expect(rows(page)).toHaveCount(5);

  await filter(page, "Type").click();
  await expect(types.locator("label")).toHaveText(["JPG", "PNG", "GIF"]);
  await expect(types.getByRole("group")).toHaveCount(1);

  // Several formats at once
  await tick(page, "Format", "Audio");
  await expect(filter(page, "Format")).toHaveText("Format:Image, Audio");
  await expect(rows(page)).toHaveCount(9);
  await expect(rows(page).getByText(/^Video/)).toHaveCount(0);
  await filter(page, "Type").click();
  await expect(types.locator("label")).toHaveText(["JPG", "PNG", "GIF", "MP3", "WAV", "OGG"]);
});

test("TC-SRCH-004: Size filter and its limits", async ({ page }) => {
  const sizes = options(page, "Size");
  await filter(page, "Size").click();

  await sizes.getByLabel("Up to 1 MB").check();
  await expect(rows(page)).toHaveCount(10);
  await expect(rows(page).filter({ hasText: "landscape-1mb.jpg" })).toBeVisible();
  await sizes.getByLabel("Up to 1 MB").uncheck();

  const files = {
    "1–5 MB": ["landscape-5mb.jpg"],
    "5–10 MB": ["test-pattern-10mb.mov", "melody-10mb.wav"],
    "10–25 MB": ["test-pattern-25mb.mp4"],
    "25–50 MB": ["test-pattern-50mb.mp4"],
  };
  for (const [size, names] of Object.entries(files)) {
    await sizes.getByLabel(size, { exact: true }).check();
    await expectFiles(page, names);
    await sizes.getByLabel(size, { exact: true }).uncheck();
  }

  // Several sizes at once
  await sizes.getByLabel("25–50 MB").check();
  await sizes.getByLabel("1–5 MB", { exact: true }).check();
  await expect(sizes).toBeVisible();
  await expect(filter(page, "Size")).toHaveText("Size:1–5 MB, 25–50 MB");
  await expectFiles(page, ["landscape-5mb.jpg", "test-pattern-50mb.mp4"]);
});

test("TC-SRCH-005: Nothing found, Clear all", async ({ page }) => {
  const clear = page.getByRole("button", { name: "Clear all" });
  await expect(rows(page)).toHaveCount(15);
  await expect(clear).toHaveCount(0);
  await tick(page, "Format", "Audio");
  await nameField(page).fill("landscape");
  await expect(page.getByText("No files found")).toBeVisible();
  await expect(rows(page)).toHaveCount(0);
  await clear.click();
  await expect(nameField(page)).toHaveValue("");
  await expect(filter(page, "Format")).toHaveText("Format:Any");
  await expect(rows(page)).toHaveCount(15);
});

for (const file of TEST_FILES) {
  test(`TC-SRCH-006: Download ${file.name}`, async ({ page }) => {
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: `Download ${file.name}`, exact: true }).click(),
    ]);
    expect(download.suggestedFilename()).toBe(file.name);
    const path = await download.path();
    expect((await readFile(path)).length).toBe(file.sizeBytes);

    // Open the downloaded file in the browser: a broken file fires "error" instead of loading.
    await page.evaluate(() => {
      const input = document.createElement("input");
      input.type = "file";
      input.id = "downloaded";
      document.body.append(input);
    });
    await page.locator("#downloaded").setInputFiles(path);
    const opens = await page.evaluate((kind) => {
      const url = URL.createObjectURL(document.querySelector<HTMLInputElement>("#downloaded")!.files![0]);
      const element = document.createElement(kind === "image" ? "img" : kind);
      return new Promise<boolean>((resolve) => {
        element.addEventListener(kind === "image" ? "load" : "loadeddata", () => resolve(true));
        element.addEventListener("error", () => resolve(false));
        element.src = url;
      });
    }, file.kind);
    // H.264 videos open only in browsers that have that codec; plain Chromium may not.
    const canPlay = await page.evaluate(
      () => document.createElement("video").canPlayType('video/mp4; codecs="avc1.64001f"') !== "",
    );
    if (canPlay || !["mp4", "mov"].includes(file.format)) expect(opens).toBe(true);
  });
}

test("TC-SRCH-007: Failed download shows an error", async ({ page }) => {
  const button = page.getByRole("button", { name: "Download melody.ogg" });
  const error = rows(page).getByRole("alert");
  await page.route("**/test-files/**", (route) => route.abort());
  await button.click();
  await expect(error).toContainText("could not be downloaded");
  await page.unroute("**/test-files/**");
  await Promise.all([page.waitForEvent("download"), button.click()]);
  await expect(error).toHaveCount(0);
});

test("TC-SRCH-008: Dropdowns work with the keyboard", async ({ page }) => {
  await filter(page, "Format").focus();
  await page.keyboard.press("Enter");
  await expect(options(page, "Format")).toBeVisible();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await expect(filter(page, "Format")).toHaveText("Format:Image");
  await expect(options(page, "Format")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(options(page, "Format")).toBeHidden();
  await expect(rows(page)).toHaveCount(5);
});

for (const width of [320, 375]) {
  test(`TC-SRCH-009: Search page fits on a phone screen (${width} px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    for (const name of ["Format", "Type", "Size"]) {
      await filter(page, name).click();
      const box = (await options(page, name).boundingBox())!;
      expect(box.x, `${name}: left edge`).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width, `${name}: right edge`).toBeLessThanOrEqual(width);
    }
    for (const row of await rows(page).all()) {
      const size = (await row.getByText(/^[\d.]+ (KB|MB)$/).boundingBox())!;
      expect(size.height, "size is on one line").toBeLessThan(30);
      const card = (await row.boundingBox())!;
      const button = (await row.getByRole("button", { name: /^Download / }).boundingBox())!;
      expect(button.x + button.width, "Download is inside the row").toBeLessThan(card.x + card.width);
    }
    const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(pageWidth).toBeLessThanOrEqual(width);
  });
}

test("TC-SRCH-010: Each file has a preview", async ({ page }) => {
  for (const file of TEST_FILES) {
    const row = rows(page).filter({ hasText: file.name });
    const picture = row.locator("img");
    if (file.kind === "audio") {
      await expect(row.locator("svg").first()).toBeVisible();
      await expect(picture).toHaveCount(0);
    } else {
      await picture.scrollIntoViewIfNeeded();
      // A broken picture has no natural size.
      await expect(picture).not.toHaveJSProperty("naturalWidth", 0);
    }
  }
});

test("TC-SRCH-011: Files play and open on the site", async ({ page }) => {
  // WebM and audio play in every Chromium; MP4 and MOV depend on the browser's codecs.
  for (const name of ["test-pattern-360p.webm", "melody.wav", "tone-440hz.mp3", "melody.ogg"]) {
    await page.getByRole("button", { name: `Play ${name}`, exact: true }).click();
    const dialog = page.getByRole("dialog", { name });
    const player = dialog.locator("video, audio");
    await expect
      .poll(() => player.evaluate((element: HTMLMediaElement) => element.currentTime))
      .toBeGreaterThan(0);
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }

  await page.getByRole("button", { name: "View landscape-5mb.jpg" }).click();
  const picture = page.getByRole("dialog").getByRole("img", { name: "landscape-5mb.jpg" });
  await expect(picture).not.toHaveJSProperty("naturalWidth", 0);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

for (const width of [320, 390, 1280]) {
  test(`TC-SRCH-012: Each list is as wide as its button at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 });

    const expectSameWidth = async (name: string) => {
      const button = (await filter(page, name).boundingBox())!;
      const list = (await options(page, name).boundingBox())!;
      expect(list.x).toBeCloseTo(button.x, 0);
      expect(list.width).toBeCloseTo(button.width, 0);
    };

    for (const name of ["Format", "Type", "Size"]) {
      await filter(page, name).click();
      await expect(options(page, name)).toBeVisible();
      await expectSameWidth(name);
      await options(page, name).getByRole("checkbox").first().check();
      await expectSameWidth(name);
      await page.keyboard.press("Escape");
    }
  });
}

test("TC-SRCH-013: Type does not fit the Format", async ({ page }) => {
  const type = filter(page, "Type");
  const types = options(page, "Type");
  const message = page.getByText(/not an? .* type\./);
  const mp4Names = TEST_FILES.filter((file) => file.format === "mp4").map((file) => file.name);

  await tick(page, "Type", "PNG");
  await tick(page, "Format", "Video");
  await expect(type).toHaveText("Type:PNG");
  await expect(type).toHaveAccessibleDescription("PNG is not a video type.");
  await expect(message).toBeVisible();
  await expect(rows(page)).toHaveCount(0);
  await expect(page.getByText("No files found")).toHaveCount(0);
  await type.click();
  await expect(types.locator("label")).toHaveText(["PNG", "MP4", "WEBM", "MOV"]);
  await expect(types.getByLabel("PNG")).toBeChecked();

  // PNG leaves the list when it is unticked; the keyboard still works in the dropdown.
  await types.getByLabel("PNG").focus();
  await page.keyboard.press("Space");
  await expect(types.locator("label")).toHaveText(["MP4", "WEBM", "MOV"]);
  await expect(type).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(types).toBeHidden();

  await page.getByRole("button", { name: "Clear all" }).click();
  await tick(page, "Type", "PNG");
  await tick(page, "Format", "Video");
  await page.getByRole("button", { name: "Reset Type" }).click();
  await expect(type).toHaveText("Type:Any");
  await expect(message).toHaveCount(0);
  await expect(type).toHaveAccessibleDescription("");
  await expect(rows(page)).toHaveCount(TEST_FILES.filter((file) => file.kind === "video").length);

  // Only some of the types do not fit
  await page.getByRole("button", { name: "Clear all" }).click();
  await tick(page, "Type", "PNG");
  await tick(page, "Type", "MP4");
  await tick(page, "Format", "Video");
  await expect(type).toHaveText("Type:PNG, MP4");
  await expect(message).toHaveText("PNG is not a video type.");
  await expectFiles(page, mp4Names);
  await page.getByRole("button", { name: "Remove PNG" }).click();
  await expect(type).toHaveText("Type:MP4");
  await expect(message).toHaveCount(0);
  await expectFiles(page, mp4Names);

  await tick(page, "Format", "Image");
  await untick(page, "Format", "Video");
  await expect(message).toHaveText("MP4 is not an image type.");
  await expect(rows(page)).toHaveCount(0);
  await tick(page, "Format", "Video");
  await expect(message).toHaveCount(0);
  await expect(type).toHaveText("Type:MP4");
  await expectFiles(page, mp4Names);
});

test("TC-SRCH-014: Every Type and Format mismatch is explained", async ({ page }) => {
  const kinds = { Image: ["JPG", "PNG", "GIF"], Video: ["MP4", "WEBM", "MOV"], Audio: ["MP3", "WAV", "OGG"] };
  const articles: Record<string, string> = { Image: "an image", Video: "a video", Audio: "an audio" };
  for (const [ownKind, types] of Object.entries(kinds)) {
    for (const type of types) {
      await tick(page, "Type", type);
      for (const kind of Object.keys(kinds).filter((kind) => kind !== ownKind)) {
        await tick(page, "Format", kind);
        await expect(filter(page, "Type")).toHaveText(`Type:${type}`);
        await expect(page.getByText(`${type} is not ${articles[kind]} type.`, { exact: true })).toBeVisible();
        await expect(rows(page)).toHaveCount(0);
        await untick(page, "Format", kind);
      }
      await page.getByRole("button", { name: "Clear all" }).click();
    }
  }
});

test.describe("on an iPhone", () => {
  test.use({ userAgent: devices["iPhone 15"].userAgent });

  // A stand-in for the iPhone's system menu. Each answer is for one opening: null means "saved",
  // otherwise it is the name of the error the browser gives.
  async function mockShareMenu(page: Page, answers: (string | null)[]) {
    await page.addInitScript((answers) => {
      const shared: string[] = [];
      Object.assign(window, { shared });
      Object.assign(navigator, {
        canShare: () => true,
        share: async ({ files }: { files: File[] }) => {
          shared.push(`${files[0].name} ${files[0].type} ${files[0].size}`);
          const error = answers.shift();
          if (error) throw new DOMException("", error);
        },
      });
    }, answers);
    await page.reload();
  }
  const shared = (page: Page) => page.evaluate(() => (window as unknown as { shared: string[] }).shared);

  test("TC-SRCH-015: Download opens the system menu", async ({ page }) => {
    let savedFromLink = 0;
    page.on("download", () => savedFromLink++);
    await mockShareMenu(page, [null, "AbortError"]);
    const button = page.getByRole("button", { name: "Download bouncing-ball.gif" });
    const file = "bouncing-ball.gif image/gif 24735";
    await button.click();
    await expect.poll(() => shared(page)).toEqual([file]);

    // The user closes the menu.
    await button.click();
    await expect.poll(() => shared(page)).toEqual([file, file]);
    await expect(button).toHaveText("Download");
    await expect(rows(page).getByRole("alert")).toHaveCount(0);
    expect(savedFromLink).toBe(0);
  });

  test("TC-SRCH-015: Save asks for one more tap when preparing took too long", async ({ page }) => {
    await mockShareMenu(page, ["NotAllowedError", null]);
    await page.getByRole("button", { name: "Download landscape-5mb.jpg" }).click();
    const save = page.getByRole("button", { name: "Save landscape-5mb.jpg" });
    await expect(save).toHaveText("Save");
    await save.click();
    await expect(page.getByRole("button", { name: "Download landscape-5mb.jpg" })).toBeEnabled();
    const file = "landscape-5mb.jpg image/jpeg 5242880";
    expect(await shared(page)).toEqual([file, file]);
  });

  test("TC-SRCH-015: Without the system menu the file is saved from a link", async ({ page }) => {
    await mockShareMenu(page, ["NotAllowedError", "NotAllowedError"]);
    await page.getByRole("button", { name: "Download melody.ogg" }).click();
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Save melody.ogg" }).click(),
    ]);
    expect(download.suggestedFilename()).toBe("melody.ogg");
  });
});

for (const width of [320, 375, 402, 1280]) {
  test(`TC-SRCH-016: Download button does not change its size (${width} px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    // The file is not given until the button has been measured.
    let release = () => {};
    const measured = new Promise<void>((resolve) => (release = resolve));
    await page.route("**/test-files/melody.ogg", async (route) => {
      await measured;
      await route.continue();
    });
    const button = page.getByRole("button", { name: "Download melody.ogg" });
    await button.scrollIntoViewIfNeeded();
    const before = await button.boundingBox();
    await button.click();
    await expect(button).toHaveText("Preparing…");
    expect(await button.boundingBox()).toEqual(before);
    const [download] = await Promise.all([page.waitForEvent("download"), release()]);
    expect(download.suggestedFilename()).toBe("melody.ogg");
  });
}

for (const width of [320, 375, 390, 402]) {
  test(`TC-SRCH-017: Filters are as wide as the search field on a phone (${width} px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });

    const expectSameEdges = async () => {
      const field = (await nameField(page).boundingBox())!;
      const list = (await page.getByRole("list", { name: "Files" }).boundingBox())!;
      expect(list.x).toBeCloseTo(field.x, 0);
      expect(list.width).toBeCloseTo(field.width, 0);

      // The left and right edge of each line of filters.
      const lines = new Map<number, { left: number; right: number }>();
      // Clear all is shown only when something is set, and can stand next to a filter.
      const buttons = page.getByRole("button", { name: /^(Format:|Type:|Size:|Clear all$)/ });
      for (const button of await buttons.all()) {
        const box = (await button.boundingBox())!;
        const line = lines.get(Math.round(box.y)) ?? { left: Infinity, right: 0 };
        lines.set(Math.round(box.y), {
          left: Math.min(line.left, box.x),
          right: Math.max(line.right, box.x + box.width),
        });
      }
      for (const { left, right } of lines.values()) {
        expect(left).toBeCloseTo(field.x, 0);
        expect(right).toBeCloseTo(field.x + field.width, 0);
      }
    };

    await expectSameEdges();
    await tick(page, "Format", "Image");
    await tick(page, "Type", "JPG");
    await tick(page, "Size", "Up to 1 MB");
    await expectSameEdges();
  });
}
