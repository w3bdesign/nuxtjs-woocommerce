import { expect, test, type Page } from "@playwright/test";

for (const url of ["/search", "/search?q=test"]) {
  test(`server renders ${url} before hydration`, async ({ request }) => {
    const response = await request.get(url);
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain('id="search-input"');
  });
}

function matches(query: string, first: number, offset: number) {
  const total = query === "many" ? 25 : query === "legacy" ? 2 : query === "test" ? 1 : 0;
  const products = Array.from({ length: Math.min(first, total - offset) }, (_, i) => ({
    databaseId: 123 + offset + i,
    name: query === "test" ? "Test chair" : `Chair ${offset + i + 1}`,
    slug: query === "test" ? "oak-chair" : `oak-${offset + i + 1}`,
  }));
  return { products, total };
}

async function mockProductSearch(page: Page) {
  const requests: string[] = [];
  let retry = false;
  await page.route("**/1/indexes/*/query**", async (route) => {
    const { query, hitsPerPage, page: number } = JSON.parse(route.request().postData() ?? "{}");
    requests.push("algolia");
    if (query === "failure" || (number === 1 && !retry)) {
      retry = true;
      return route.fulfill({ status: 400, json: { message: "Unavailable" } });
    }
    const { products, total } = matches(query, hitsPerPage, number * hitsPerPage);
    const hits = products.map((item) => ({
      objectID: String(item.databaseId),
      product_name: item.name,
      product_slug: query === "legacy" ? undefined : item.slug,
      regular_price: "199",
    }));
    await route.fulfill({ json: { hits, nbHits: total, nbPages: Math.ceil(total / hitsPerPage) } });
  });
  await page.route("**/api/graphql", async (route) => {
    const { operationName, variables } = route.request().postDataJSON();
    if (operationName === "ProductSlugs") {
      requests.push("slugs");
      expect(variables.ids).toEqual([123, 124]);
      const nodes = matches("legacy", 2, 0).products.reverse();
      return route.fulfill({ json: { data: { products: { nodes } } } });
    }
    if (operationName !== "SearchProducts") return route.continue();
    requests.push("graphql");
    const { search, first, after } = variables;
    if (search === "failure" || (after && !retry)) {
      retry = true;
      return route.fulfill({ json: { errors: [{ message: "Unavailable" }] } });
    }
    const offset = after === "next-page" ? 24 : 0;
    const { products: nodes, total } = matches(search, first, offset);
    const pageInfo = { hasNextPage: offset + first < total, endCursor: "next-page" };
    return route.fulfill({ json: { data: { products: { nodes, pageInfo } } } });
  });
  return requests;
}

test("header suggests products, supports keyboard navigation and opens full results", async ({ page }) => {
  const requests = await mockProductSearch(page);
  await page.goto("/cart");
  const trigger = page.getByRole("banner").getByRole("button", { name: "Search", exact: true });
  await trigger.click();
  const panel = page.getByRole("dialog", { name: "Product search" });
  const box = panel.getByRole("searchbox");
  await expect(box).toBeFocused();
  await expect(panel.getByText("Start typing to search the store.")).toBeVisible();
  expect(requests).toEqual([]);
  await box.fill("many");
  const links = panel.getByRole("link");
  await expect(links).toHaveCount(5);
  await box.press("ArrowDown");
  await expect(links.first()).toBeFocused();
  await expect(links.first()).toHaveAttribute("href", "/product/oak-1");
  await links.first().press("ArrowUp");
  await expect(box).toBeFocused();
  await box.press("Escape");
  await expect(panel).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(box).toHaveValue("");
  await box.fill("test");
  await expect(links.first()).toHaveAttribute("href", "/product/oak-chair");
  await box.press("Enter");
  await expect(page).toHaveURL(/\/search\?q=test$/);
  await expect(page.getByRole("article")).toHaveCount(1);
  expect(await page.pageErrors()).toEqual([]);
});

test("search stays empty until something is typed and clears results", async ({ page }) => {
  const requests = await mockProductSearch(page);
  await page.goto("/search");
  const box = page.getByRole("searchbox", { name: "Search products" });
  await expect(box).toBeFocused();
  await expect(page.getByRole("main").getByText("Start typing to search the store.")).toBeVisible();
  await expect(page.getByRole("main").getByRole("article")).toHaveCount(0);
  expect(requests).toEqual([]);
  await box.fill("test");
  await expect(page.getByRole("article").getByRole("heading", { name: "Test chair" })).toBeVisible();
  await box.fill("");
  await expect(page).toHaveURL(/\/search$/);
  expect(requests).toHaveLength(1);
  await expect(page.getByRole("main").getByRole("article")).toHaveCount(0);
  expect(await page.pageErrors()).toEqual([]);
});

test("search finds products", async ({ page }) => {
  const requests = await mockProductSearch(page);
  await page.goto("/search?q=test");
  await expect(page.getByRole("searchbox", { name: "Search products" })).toHaveValue("test");
  await expect(page.getByText("1 result for “test”")).toBeVisible();
  await expect(page.getByRole("article").getByRole("heading", { name: "Test chair" })).toBeVisible();
  expect(requests).toHaveLength(1);
  if (process.env.SEARCH_PROVIDER) expect(requests[0]).toBe(process.env.SEARCH_PROVIDER);
  await expect(page.getByRole("article").getByRole("link")).toHaveAttribute("href", "/product/oak-chair");
  expect(await page.pageErrors()).toEqual([]);
});

test("search handles provider errors and recovers", async ({ page }) => {
  await mockProductSearch(page);
  await page.goto("/search?q=failure");
  await expect(page.getByText(/Search is unavailable/)).toBeVisible();
  await page.getByRole("searchbox").fill("missing");
  await expect(page.getByText(/No matches for/)).toBeVisible();
  expect(await page.pageErrors()).toEqual([]);
});

test("load more preserves the first page on failure, retries and resets on a new query", async ({ page }) => {
  await mockProductSearch(page);
  await page.goto("/search?q=many");
  const cards = page.getByRole("article");
  await expect(cards).toHaveCount(24);
  const more = page.getByRole("button", { name: "Load more products" });
  await more.click();
  await expect(page.getByText(/Search is unavailable/)).toBeVisible();
  await expect(cards).toHaveCount(24);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(cards).toHaveCount(25);
  await expect(cards.last().getByRole("link")).toHaveAttribute("href", "/product/oak-25");
  await expect(more).not.toBeVisible();
  await page.getByRole("searchbox").fill("test");
  await expect(cards).toHaveCount(1);
  await expect(page.getByText("1 result for “test”")).toBeVisible();
});

test("older records use one slug query and retain search ranking", async ({ page }) => {
  const requests = await mockProductSearch(page);
  await page.goto("/search?q=legacy");
  const links = page.getByRole("article").getByRole("link");
  await expect(links).toHaveCount(2);
  await expect(links.first()).toHaveAttribute("href", "/product/oak-1");
  await expect(links.last()).toHaveAttribute("href", "/product/oak-2");
  expect(requests).toEqual(requests[0] === "algolia" ? ["algolia", "slugs"] : ["graphql"]);
});

test("header search can replace a query on the results page and go back", async ({ page }) => {
  await mockProductSearch(page);
  await page.goto("/search?q=test");
  await expect(page.getByRole("article")).toHaveCount(1);
  await page.getByRole("banner").getByRole("button", { name: "Search", exact: true }).click();
  const panel = page.getByRole("dialog", { name: "Product search" });
  await panel.getByRole("searchbox").fill("many");
  await expect(panel.getByRole("link")).toHaveCount(5);
  await panel.getByRole("button", { name: "See all results" }).click();
  await expect(panel).not.toBeVisible();
  await expect(page).toHaveURL(/\/search\?q=many$/);
  await expect(page.getByRole("article")).toHaveCount(24);
  await page.goBack();
  await expect(page.getByRole("main").getByRole("searchbox")).toHaveValue("test");
  await expect(page.getByRole("article")).toHaveCount(1);
});

test("header search shows only the label on desktop and only the icon on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto("/cart");
  const header = page.getByRole("banner");
  const search = header.getByRole("button", { name: "Search", exact: true });
  const icon = search.locator(".iconify");
  const label = search.getByText("Search", { exact: true });
  await expect(label).toBeVisible();
  await expect(icon).toBeHidden();

  await page.setViewportSize({ width: 360, height: 800 });
  await expect(icon).toBeVisible();
  await expect(label).toBeHidden();
});
