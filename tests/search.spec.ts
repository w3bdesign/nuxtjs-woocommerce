import { expect, test, type Page } from "@playwright/test";

for (const url of ["/search", "/search?q=test"]) {
  test(`server renders ${url} before hydration`, async ({ request }) => {
    const response = await request.get(url);
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain('id="search-input"');
  });
}

async function mockProductSearch(page: Page) {
  const requests: string[] = [];
  await page.route("**/1/indexes/*/query**", async (route) => {
    // Algolia sends JSON with a form content type.
    const { query } = JSON.parse(route.request().postData() ?? "{}");
    requests.push("algolia");
    if (query === "failure") return route.fulfill({ status: 400, json: { message: "Unavailable" } });
    const hits = query === "test" ? [{ objectID: "123", product_name: "Test chair", regular_price: "199" }] : [];
    await route.fulfill({ json: { hits, nbHits: hits.length } });
  });
  await page.route("**/api/graphql", async (route) => {
    const { operationName, variables } = route.request().postDataJSON();
    if (operationName !== "SearchProducts") return route.continue();
    requests.push("graphql");
    if (variables.search === "failure") return route.fulfill({ json: { errors: [{ message: "Unavailable" }] } });
    const nodes = variables.search === "test" ? [{ databaseId: 123, name: "Test chair", slug: "oak-chair" }] : [];
    await route.fulfill({ json: { data: { products: { nodes, pageInfo: { hasNextPage: false } } } } });
  });
  return requests;
}

test("search opens from the header and stays empty until something is typed", async ({ page }) => {
  const requests = await mockProductSearch(page);
  await page.goto("/cart");
  await page.getByRole("banner").getByRole("link", { name: "Search" }).click();
  const box = page.getByRole("searchbox", { name: "Search products" });
  await expect(box).toBeFocused();
  await expect(page.getByText("Start typing to search the store.")).toBeVisible();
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
  if (requests[0] === "graphql") {
    await expect(page.getByRole("article").getByRole("link")).toHaveAttribute("href", "/product/oak-chair");
  }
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
