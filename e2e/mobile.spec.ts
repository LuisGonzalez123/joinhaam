import { expect, test } from "@playwright/test";

test.describe("mobile layout", () => {
  test.skip(({ isMobile }) => !isMobile, "mobile project only");

  test("shows bottom nav and join cta", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("navigation", { name: "Primary mobile" })).toBeVisible();
    await expect(page.getByRole("link", { name: "home" })).toBeVisible();
    await expect(page.getByRole("button", { name: /join haam/i })).toBeVisible();
  });

  test("hides desktop sidebar", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".app-sidebar")).toBeHidden();
  });

  test("can open bill detail on phone", async ({ page }) => {
    await page.goto("/?tab=house");
    const firstBill = page.locator(".bill-card__title-link").first();
    await expect(firstBill).toBeVisible({ timeout: 30_000 });
    await firstBill.click();
    await expect(page).toHaveURL(/\/bills\//);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible({
      timeout: 30_000,
    });
    await expect(page.getByRole("navigation", { name: "Primary mobile" })).toBeVisible();
  });
});
