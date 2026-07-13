import { test, expect, type Page } from "@playwright/test";

const BASE = process.env.E2E_BASE_URL ?? "http://localhost:8080";

/**
 * Reads the numeric count badge for a top-level nav item inside the mega
 * menu. The GroupedShopNavBar renders `Name` followed by a number span; we
 * match by role/name to stay resilient against styling changes.
 */
async function readMenuCount(page: Page, categoryName: string): Promise<number> {
  await page.getByRole("button", { name: /shop/i }).first().hover();
  const link = page.getByRole("link", { name: new RegExp(categoryName, "i") }).first();
  await expect(link).toBeVisible({ timeout: 5000 });
  const text = (await link.innerText()).trim();
  const match = text.match(/(\d[\d,]*)/);
  return match ? Number(match[1].replace(/,/g, "")) : NaN;
}

/**
 * Reads the "Showing X of Y" summary on a shop category page.
 */
async function readShopTotal(page: Page, slug: string): Promise<number> {
  await page.goto(`${BASE}/shop/${slug}`);
  const summary = page.locator('text=/of\\s+\\d[\\d,]*/i').first();
  await expect(summary).toBeVisible({ timeout: 15000 });
  const text = (await summary.innerText()).trim();
  const match = text.match(/of\s+(\d[\d,]*)/i);
  return match ? Number(match[1].replace(/,/g, "")) : NaN;
}

const CATEGORIES: Array<{ name: string; slug: string }> = [
  { name: "Balloons", slug: "balloons" },
  { name: "Birthdays", slug: "birthdays" },
  { name: "Costumes", slug: "costumes" },
  { name: "Party Supplies", slug: "party-supplies" },
  { name: "Seasonal", slug: "seasonal" },
  { name: "Shop by Color", slug: "shop-by-color" },
  { name: "Themes", slug: "themes-occasions" },
];

for (const cat of CATEGORIES) {
  test(`menu vs shop count parity: ${cat.name}`, async ({ page }) => {
    await page.goto(BASE);
    const menu = await readMenuCount(page, cat.name);
    const shop = await readShopTotal(page, cat.slug);
    expect.soft(menu, `menu count is a number for ${cat.name}`).not.toBeNaN();
    expect.soft(shop, `shop count is a number for ${cat.name}`).not.toBeNaN();
    expect(menu, `menu badge (${menu}) must equal shop total (${shop}) for ${cat.name}`).toBe(shop);
  });
}