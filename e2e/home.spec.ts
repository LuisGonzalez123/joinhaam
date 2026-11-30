import { expect, test } from "@playwright/test";

test.describe("home feed", () => {
  test("loads brand, search, and feed tabs", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: "haam" }).first()).toBeVisible();
    await expect(page.getByPlaceholder("search haam")).toBeVisible();
    await expect(page.getByRole("tab", { name: "house" })).toBeVisible();
    await expect(page.getByRole("tab", { name: "senate" })).toBeVisible();
    await expect(page.getByRole("tab", { name: "supreme court" })).toBeVisible();
  });

  test("shows bill cards from live feed", async ({ page }) => {
    await page.goto("/?tab=house");
    const title = page.locator(".bill-card__title").first();
    await expect(title).toBeVisible({ timeout: 30_000 });
    await expect(title).not.toHaveText("");
  });

  test("switches to senate tab", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "senate" }).click();
    await expect(page).toHaveURL(/tab=senate/);
    await expect(page.getByRole("tab", { name: "senate" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });
});
