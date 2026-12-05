import { expect, test, type Page } from "@playwright/test";

/**
 * Runs against the live WooCommerce demo backend. Each test gets a fresh
 * browser context, so it also gets a fresh WooCommerce cart session.
 * Nothing here places an order.
 */

async function openFirstProduct(page: Page) {
  await page.goto("/products");
  const card = page.getByRole("main").getByRole("article").first();
  await expect(card).toBeVisible();
  const name = (await card.getByRole("heading").textContent())?.trim() ?? "";
  await card.getByRole("link").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
  return name;
}

async function addCurrentProductToBag(page: Page) {
  await page.getByRole("button", { name: "Add to bag" }).click();
  const bag = page.getByRole("dialog", { name: "Shopping bag" });
  await expect(bag).toBeVisible();
  return bag;
}

test("home renders hero, featured product and category index", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Home · Nuxt WooCommerce");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("complementary", { name: "Featured product" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Browse by category" }).getByRole("link").first()).toBeVisible();
});

test("prices are parsed from WooCommerce's localised strings", async ({ page }) => {
  await page.goto("/products");
  const price = page.getByRole("main").getByRole("article").first().locator(".price").first();
  await expect(price).toBeVisible();
  // "kr&nbsp;699,00" must render as 699 kr, never 69 900 kr.
  const digits = Number((await price.innerText()).split(/\s{2,}|,\s*was/)[0]!.replace(/\D/g, ""));
  expect(digits).toBeGreaterThan(0);
  expect(digits).toBeLessThan(50_000);
});

test("product page loads by slug and adds to the bag", async ({ page }) => {
  const name = await openFirstProduct(page);
  const bag = await addCurrentProductToBag(page);
  await expect(bag.getByRole("listitem").filter({ hasText: name })).toBeVisible();
  await expect(page.getByRole("button", { name: /Open bag, 1 item/ })).toBeAttached();
});

test("bag quantity can be changed and the item removed", async ({ page }) => {
  const name = await openFirstProduct(page);
  const bag = await addCurrentProductToBag(page);

  await bag.getByRole("button", { name: `Increase quantity of ${name}`.toLowerCase() }).click();
  await expect(bag.getByRole("spinbutton", { name: `Quantity of ${name}` })).toHaveValue("2");
  await expect(page.getByRole("button", { name: /Open bag, 2 items/ })).toBeAttached();

  await bag.getByRole("button", { name: `Remove ${name}` }).click();
  await expect(bag.getByText("Your bag is empty.")).toBeVisible();
});

test("checkout validates required fields without placing an order", async ({ page }) => {
  await openFirstProduct(page);
  await addCurrentProductToBag(page);
  await page.getByRole("link", { name: "Checkout" }).click();
  await expect(page).toHaveURL(/\/checkout$/);

  await page.getByRole("button", { name: "Place order" }).click();
  await expect(page.getByText("Enter your email")).toBeVisible();
  await expect(page.getByLabel("Email")).toBeFocused();
  await expect(page.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");

  await page.getByLabel("Email").fill("not-an-email");
  await expect(page.getByText("Enter an email like name@example.com")).toBeVisible();
  await expect(page).toHaveURL(/\/checkout$/);
});

test("search finds products", async ({ page }) => {
  await page.goto("/search?q=test");
  await expect(page.getByRole("searchbox", { name: "Search products" })).toHaveValue("test");
  await expect(page.getByText(/\d+ results? for “test”/)).toBeVisible();
  await expect(page.getByRole("main").getByRole("article").first()).toBeVisible();
});

test("categories link to category pages", async ({ page }) => {
  await page.goto("/categories");
  const first = page.getByRole("main").getByRole("listitem").getByRole("link").first();
  const label = (await first.locator("span").first().textContent())?.trim() ?? "";
  await first.click();
  await expect(page).toHaveURL(/\/category\//);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(label);
});

test("unknown routes show the branded 404", async ({ page }) => {
  const response = await page.goto("/this-page-does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "This page isn't on the shelf." })).toBeVisible();
});
