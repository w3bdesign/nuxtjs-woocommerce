import type { ApolloClient, DocumentNode, NormalizedCacheObject } from "@apollo/client/core";
import type { Category, FilterableProduct, Product, ProductSummary } from "~/types/woo";
import {
  CATEGORIES_QUERY,
  CATEGORY_PRODUCTS_QUERY,
  FILTERABLE_PRODUCTS_QUERY,
  PRODUCT_QUERY,
  PRODUCTS_QUERY,
} from "~/graphql/queries";

/**
 * SSR-friendly GraphQL fetch: runs once on the server, hydrates on the client,
 * and re-runs when any reactive variable changes.
 */
function useWooQuery<TData, TResult>(
  key: MaybeRefOrGetter<string>,
  query: DocumentNode,
  variables: MaybeRefOrGetter<Record<string, unknown>>,
  select: (data: TData) => TResult,
) {
  const nuxtApp = useNuxtApp();
  return useAsyncData(
    key,
    async () => {
      const client = nuxtApp.$apollo.defaultClient as ApolloClient<NormalizedCacheObject>;
      const { data } = await client.query<TData>({
        query,
        variables: toValue(variables),
        fetchPolicy: "no-cache",
      });
      return select(data);
    },
    { watch: [() => toValue(variables)] },
  );
}

export function useProducts(first = 24) {
  return useWooQuery<{ products: { nodes: ProductSummary[] } }, ProductSummary[]>(
    `products-${first}`,
    PRODUCTS_QUERY,
    { first },
    (d) => d.products.nodes,
  );
}

/** Products with their categories, colours and sizes, for the filterable /products page. */
export function useFilterableProducts(first = 100) {
  return useWooQuery<{ products: { nodes: FilterableProduct[] } }, FilterableProduct[]>(
    `filterable-products-${first}`,
    FILTERABLE_PRODUCTS_QUERY,
    { first },
    (d) => d.products.nodes,
  );
}

export function useCategories() {
  return useWooQuery<{ productCategories: { nodes: Category[] } }, Category[]>(
    "categories",
    CATEGORIES_QUERY,
    {},
    (d) => d.productCategories.nodes.filter((c) => c.slug !== "uncategorized"),
  );
}

export function useCategory(slug: MaybeRefOrGetter<string>) {
  type Result = (Category & { description?: string | null; products: ProductSummary[] }) | null;
  return useWooQuery<
    { productCategory: (Category & { description?: string | null; products: { nodes: ProductSummary[] } }) | null },
    Result
  >(
    () => `category-${toValue(slug)}`,
    CATEGORY_PRODUCTS_QUERY,
    () => ({ slug: toValue(slug) }),
    (d) => (d.productCategory ? { ...d.productCategory, products: d.productCategory.products.nodes } : null),
  );
}

export function useProduct(slug: MaybeRefOrGetter<string>) {
  return useWooQuery<{ product: Product | null }, Product | null>(
    () => `product-${toValue(slug)}`,
    PRODUCT_QUERY,
    () => ({ slug: toValue(slug) }),
    // Descriptions are rendered with v-html, so sanitize them here, once, where the data enters the app.
    (d) =>
      d.product && {
        ...d.product,
        description: sanitizeHtml(d.product.description),
        shortDescription: sanitizeHtml(d.product.shortDescription),
      },
  );
}
