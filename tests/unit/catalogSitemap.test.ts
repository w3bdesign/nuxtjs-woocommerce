import { afterEach, expect, it, vi } from "vitest";
import { catalogSitemap } from "../../server/utils/catalogSitemap";

afterEach(() => {
  vi.unstubAllGlobals();
});

function page(slug: string, endCursor: string | null = null) {
  const pageInfo = { endCursor, hasNextPage: !!endCursor };
  return Response.json({ data: { catalog: { nodes: [{ slug }], pageInfo } } });
}

it("paginates both connections independently and excludes uncategorized", async () => {
  const fetchPage = vi.fn(async (_url: string, options: RequestInit) => {
    const { query, variables } = JSON.parse(String(options.body));
    if (query.includes("productCategories")) {
      return variables.after === "cat" ? page("chairs") : page("uncategorized", "cat");
    }
    return variables.after === "prod" ? page("bench") : page("stool", "prod");
  });
  vi.stubGlobal("fetch", fetchPage);
  await expect(catalogSitemap("https://example.com/graphql")).resolves.toEqual([
    "/product/stool", "/product/bench", "/category/chairs",
  ]);
  expect(fetchPage).toHaveBeenCalledTimes(4);
});

it("rejects partial GraphQL results so an outage does not cache an incomplete catalog", async () => {
  vi.stubGlobal("fetch", async () => Response.json({ errors: [{ message: "Unavailable" }] }));
  await expect(catalogSitemap("https://example.com/graphql")).rejects.toThrow("Invalid sitemap response");
});

it("stops when a connection repeats its cursor", async () => {
  vi.stubGlobal("fetch", async () => page("stool", "same"));
  await expect(catalogSitemap("https://example.com/graphql")).rejects.toThrow("Invalid sitemap cursor");
});
