import { expect, test, type Page } from "@playwright/test";

/**
 * Runs against the live WooCommerce demo backend. Each test gets a fresh
 * browser context, so it also gets a fresh WooCommerce cart session.
 * Nothing here places an order.
 */

// Keep search independent of Algolia availability and changes to the live index.
async function mockProductSearch(page: Page) {
  await page.route("**/1/indexes/*/query**", async (route) => {
    // Algolia sends JSON with a form content type, so parse the raw body.
    const { query } = JSON.parse(route.request().postData() ?? "{}");
    const hits = query === "test" ? [{ objectID: "123", product_name: "Test chair", regular_price: "199" }] : [];
    await route.fulfill({ json: { hits, nbHits: hits.length } });
  });
}

async function openFirstProduct(page: Page) {
  await page.goto("/products");
  const card = page.getByRole("main").getByRole("article").first();
  await expect(card).toBeVisible();
  const name = (await card.getByRole("heading").textContent())?.trim() ?? "";
  await card.getByRole("link").click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
  return name;
}

async function addCurrentProductToCart(page: Page) {
  await page.getByRole("button", { name: "Add to cart" }).click();
  const cart = page.getByRole("dialog", { name: "Shopping cart" });
  await expect(cart).toBeVisible();
  return cart;
}

test("production server renders the homepage before hydration", async ({ request }) => {
  const response = await request.get("/");
  expect(response.status()).toBe(200);
  expect(await response.text()).toContain("<title>Home · Nuxt WooCommerce</title>");
});

test("home renders hero and products", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Home · Nuxt WooCommerce");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const hero = page.getByRole("region", { name: "Featured interiors" });
  await expect(hero).toBeVisible();
  await page.getByRole("button", { name: "Next slide" }).click();
  await expect(page.getByRole("button", { name: "Show slide 2" })).toHaveAttribute("aria-current", "true");
  await expect(page.getByRole("region", { name: "Products" }).getByRole("article").first()).toBeVisible();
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

test("product page loads by slug and adds to the cart", async ({ page }) => {
  const name = await openFirstProduct(page);
  const cart = await addCurrentProductToCart(page);
  await expect(cart.getByRole("listitem").filter({ hasText: name })).toBeVisible();
  await expect(page.getByRole("button", { name: /Open cart, 1 item/ })).toBeAttached();
});

test("cart quantity can be changed and the item removed", async ({ page }) => {
  const name = await openFirstProduct(page);
  const cart = await addCurrentProductToCart(page);

  // Verify that a fresh Apollo client can update the existing cart after reload.
  await page.reload();
  await page.getByRole("button", { name: /Open cart, 1 item/ }).click();
  await cart.getByRole("button", { name: `Increase quantity of ${name}`.toLowerCase() }).click();
  await expect(cart.getByRole("spinbutton", { name: `Quantity of ${name}` })).toHaveValue("2");
  await expect(page.getByRole("button", { name: /Open cart, 2 items/ })).toBeAttached();

  await cart.getByRole("button", { name: `Remove ${name}` }).click();
  await expect(cart.getByText("Your cart is empty.")).toBeVisible();
});

test("product filters narrow the list and reset", async ({ page }) => {
  await page.goto("/products");
  const heading = page.getByRole("heading", { level: 1 });
  const articles = page.getByRole("main").getByRole("article");
  await expect(articles.first()).toBeVisible();
  const total = await articles.count();
  await expect(heading).toContainText(`(${total})`);

  // The filters sit behind a toggle on narrow screens.
  const toggle = page.getByRole("button", { name: /^Filters/ });
  if (await toggle.isVisible()) await toggle.click();
  const filters = page.getByRole("complementary", { name: "Filters" });

  await filters.getByRole("slider", { name: "Max price" }).fill("0");
  await expect(page.getByText("No products match these filters.")).toBeVisible();
  await expect(heading).toContainText("(0)");

  await filters.getByRole("button", { name: "Reset filters" }).click();
  await expect(articles).toHaveCount(total);

  await filters.getByRole("checkbox").first().check();
  await expect(articles.first()).toBeVisible();
});

test("checkout validates required fields without placing an order", async ({ page }) => {
  await openFirstProduct(page);
  await addCurrentProductToCart(page);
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

test("search shows no products until something is typed", async ({ page }) => {
  await mockProductSearch(page);
  await page.goto("/search");
  const box = page.getByRole("searchbox", { name: "Search products" });
  await expect(page.getByText("Start typing to search the store.")).toBeVisible();
  await expect(page.getByRole("main").getByRole("article")).toHaveCount(0);
  await box.fill("test");
  await expect(page.getByRole("article").getByRole("heading", { name: "Test chair" })).toBeVisible();
  await box.fill("");
  await expect(page.getByRole("main").getByRole("article")).toHaveCount(0);
});

test("search finds products", async ({ page }) => {
  await mockProductSearch(page);
  await page.goto("/search?q=test");
  await expect(page.getByRole("searchbox", { name: "Search products" })).toHaveValue("test");
  await expect(page.getByText("1 result for “test”")).toBeVisible();
  await expect(page.getByRole("article").getByRole("heading", { name: "Test chair" })).toBeVisible();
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
