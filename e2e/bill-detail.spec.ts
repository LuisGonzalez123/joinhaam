import { expect, test } from "@playwright/test";

test.describe("bill detail", () => {
  test("opens a bill from the house feed", async ({ page }) => {
    await page.goto("/?tab=house");
    const firstBill = page.locator(".bill-card__title-link").first();
    await expect(firstBill).toBeVisible({ timeout: 30_000 });
    const title = (await firstBill.textContent())?.trim() ?? "";
    await firstBill.click();
    await expect(page).toHaveURL(/\/bills\//);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(title, {
      timeout: 30_000,
    });
    await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "overview" })).toBeVisible();
  });

  test("loads a known bill by id", async ({ page }) => {
    await page.goto("/bills/119-HR-3978");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible({
      timeout: 30_000,
    });
    await expect(page.getByText(/nuclear refuel/i).first()).toBeVisible();
  });
});
