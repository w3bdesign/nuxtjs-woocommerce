interface CatalogPage {
  nodes: { slug: string }[];
  pageInfo: { hasNextPage: boolean; endCursor: string | null };
}

export async function catalogSitemap(endpoint: string) {
  async function collect(field: "products" | "productCategories", prefix: string) {
    const urls: string[] = [];
    const cursors = new Set<string>();
    const filter = field === "productCategories" ? ", where: { hideEmpty: true }" : "";
    const query = `query Sitemap($after: String) {
      catalog: ${field}(first: 100, after: $after${filter}) {
        nodes { slug }
        pageInfo { hasNextPage endCursor }
      }
    }`;
    let after: string | null = null;
    do {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ query, variables: { after } }),
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) throw new Error(`Catalog request failed (${response.status})`);
      const result: { data?: { catalog: CatalogPage }; errors?: unknown[] } = await response.json();
      if (result.errors?.length || !result.data?.catalog) throw new Error("Invalid sitemap response");
      const { nodes, pageInfo } = result.data.catalog;
      for (const { slug } of nodes) {
        if (slug && !(field === "productCategories" && slug === "uncategorized")) urls.push(`/${prefix}/${slug}`);
      }
      if (!pageInfo.hasNextPage) break;
      after = pageInfo.endCursor;
      if (!after || cursors.has(after)) throw new Error("Invalid sitemap cursor");
      cursors.add(after);
    } while (after);
    return urls;
  }

  const pages = await Promise.all([collect("products", "product"), collect("productCategories", "category")]);
  return pages.flat();
}
