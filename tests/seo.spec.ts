import { expect, test } from "@playwright/test";

test("sitemap lists public pages and the demo catalog only", async ({ request }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.ok()).toBe(true);
  const locations = [...(await response.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => new URL(match[1]!));
  const paths = locations.map((url) => url.pathname);
  expect(paths).toEqual(expect.arrayContaining(["/", "/categories", "/products", expect.stringMatching(/^\/product\//)]));
  expect(paths).not.toContain("/category/uncategorized");
  for (const url of locations) {
    expect(url.search).toBe("");
    expect(url.pathname).toMatch(/^\/(products|categories|(?:product|category)\/[^/]+)?$/);
  }
});

test("product HTML includes an offer and breadcrumbs before hydration", async ({ request }) => {
  const listing = await request.get("/products");
  const path = (await listing.text()).match(/href="(\/product\/[^"]+)"/)?.[1];
  expect(path).toBeTruthy();
  const response = await request.get(path!);
  expect(response.ok()).toBe(true);
  const script = (await response.text()).match(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/s);
  expect(script).toBeTruthy();
  const graph = JSON.parse(script![1]!)["@graph"];
  expect(graph).toEqual(expect.arrayContaining([
    expect.objectContaining({
      "@type": "Product",
      url: expect.stringContaining(path!),
      offers: expect.objectContaining({
        "@type": expect.stringMatching(/^(Aggregate)?Offer$/),
        priceCurrency: expect.stringMatching(/^[A-Z]{3}$/),
      }),
    }),
    expect.objectContaining({ "@type": "BreadcrumbList" }),
  ]));
});
