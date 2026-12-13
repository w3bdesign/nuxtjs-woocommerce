import { PRODUCT_SLUGS_QUERY, SEARCH_PRODUCTS_QUERY } from "~/graphql/queries";
import type { ProductSummary } from "~/types/woo";

interface AlgoliaProduct {
  objectID: string | number;
  product_name: string;
  product_slug?: string;
  product_image?: string;
  price?: number;
  regular_price?: string | number;
  sale_price?: string | number;
  on_sale?: boolean;
}

interface SearchPage {
  products: ProductSummary[];
  total?: number;
  next?: number | string;
}

interface WooSearch {
  products: {
    nodes: ProductSummary[];
    pageInfo: { hasNextPage: boolean; endCursor: string | null };
  };
}

function useSearchProvider(first: number) {
  const { $apollo, $algolia } = useNuxtApp();
  const { indexName } = useRuntimeConfig().public;
  // The module registers neither its plugin nor its auto-imports without both build credentials.
  const algolia = $algolia ? useAlgoliaSearch<AlgoliaProduct>(indexName || "dfweb") : null;

  async function resolveProducts(hits: AlgoliaProduct[]) {
    const ids = hits.filter((hit) => !hit.product_slug).map((hit) => Number(hit.objectID));
    const slugs = new Map<number, string>();
    if (ids.length) {
      // Older indexes lack slugs. Fetch one batch, preserving Algolia's ranking.
      const { data } = await $apollo.query<{ products: { nodes: Pick<ProductSummary, "databaseId" | "slug">[] } }>({
        query: PRODUCT_SLUGS_QUERY,
        variables: { ids, first: ids.length },
        fetchPolicy: "no-cache",
      });
      if (!data?.products) throw new Error("Missing product slugs");
      for (const product of data.products.nodes) slugs.set(product.databaseId, product.slug);
    }
    const products: ProductSummary[] = [];
    for (const hit of hits) {
      const databaseId = Number(hit.objectID);
      const slug = hit.product_slug || slugs.get(databaseId);
      if (!slug) continue;
      const current = hit.price ?? (hit.on_sale ? hit.sale_price : undefined) ?? hit.regular_price;
      products.push({
        databaseId,
        slug,
        name: hit.product_name,
        onSale: hit.on_sale ?? false,
        image: hit.product_image ? { sourceUrl: hit.product_image } : null,
        price: current?.toString(),
        regularPrice: hit.regular_price?.toString(),
        salePrice: hit.sale_price?.toString(),
      });
    }
    return products;
  }

  return async (query: string, cursor?: number | string): Promise<SearchPage> => {
    if (algolia) {
      const page = typeof cursor === "number" ? cursor : 0;
      const { hits, nbHits, nbPages } = await algolia.search({ query, requestOptions: { hitsPerPage: first, page } });
      return {
        products: await resolveProducts(hits),
        total: nbHits,
        next: page + 1 < nbPages ? page + 1 : undefined,
      };
    }

    const { data } = await $apollo.query<WooSearch>({
      query: SEARCH_PRODUCTS_QUERY,
      variables: { search: query, first, after: cursor ?? null },
      fetchPolicy: "no-cache",
    });
    if (!data?.products) throw new Error("The store returned no search data.");
    const { nodes, pageInfo } = data.products;
    return { products: nodes, next: pageInfo.hasNextPage && pageInfo.endCursor ? pageInfo.endCursor : undefined };
  };
}

export function useProductSearch(first: number, initial = "", onSearch?: (term: string) => void) {
  const search = useSearchProvider(first);
  const query = ref(initial);
  const result = shallowRef<SearchPage | null>(null);
  const loading = ref(false);
  const failed = ref(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let generation = 0;

  async function run(append = false) {
    clearTimeout(timer);
    const term = query.value.trim();
    const previous = append ? result.value : null;
    if (!term || (append && (previous?.next == null || loading.value))) return;
    const request = ++generation;
    loading.value = true;
    failed.value = false;
    if (!append) onSearch?.(term);
    try {
      const page = await search(term, previous?.next);
      if (request !== generation) return;
      result.value = previous ? { ...page, products: [...previous.products, ...page.products] } : page;
    } catch {
      if (request === generation) failed.value = true;
    } finally {
      if (request === generation) loading.value = false;
    }
  }

  watch(query, (value) => {
    clearTimeout(timer);
    generation++;
    result.value = null;
    failed.value = false;
    loading.value = !!value.trim();
    if (loading.value) timer = setTimeout(() => run(), 200);
    else onSearch?.("");
  });
  onMounted(() => run());
  onBeforeUnmount(() => {
    clearTimeout(timer);
    generation++;
  });

  return { query, result, loading, failed, run };
}
