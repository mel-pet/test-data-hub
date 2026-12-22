import { randomUUID } from "node:crypto";
import { expect, type Page } from "@playwright/test";

// Logs in as a new user of the stand-in for Supabase (tests/mock-supabase.mjs).
export async function logIn(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(`${randomUUID()}@example.com`);
  await page.getByRole("textbox", { name: "Password" }).fill("Test-1");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Search" })).toBeVisible();
}
