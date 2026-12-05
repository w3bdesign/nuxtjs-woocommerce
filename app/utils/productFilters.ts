/**
 * Pure filtering and sorting for the /products page. `useProductFilters` wraps
 * these in reactive state; keeping them free of Vue makes them unit-testable.
 */
import type { FilterableProduct, Term } from "~/types/woo";
import { parsePrice } from "./price";

export type ProductSort = "default" | "price-low" | "price-high" | "newest";

export interface FilterOption extends Term {
  count: number;
}

export interface ProductFilterCriteria {
  categories: string[];
  sizes: string[];
  colors: string[];
  /** null means no price limit. */
  maxPrice: number | null;
}

/** The price a shopper pays: the sale price when on sale, else the price. Ranges use their lower bound. */
export function effectivePrice(product: FilterableProduct): number {
  return parsePrice(product.onSale && product.salePrice ? product.salePrice : product.price) ?? 0;
}

/** Unique terms across all products, with how many products carry each, sorted by name. */
export function collectFilterOptions(
  products: FilterableProduct[],
  pick: (product: FilterableProduct) => Term[] | null | undefined,
): FilterOption[] {
  const bySlug = new Map<string, FilterOption>();
  for (const product of products) {
    for (const term of pick(product) ?? []) {
      const option = bySlug.get(term.slug);
      if (option) option.count++;
      else bySlug.set(term.slug, { name: term.name, slug: term.slug, count: 1 });
    }
  }
  return [...bySlug.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/** True when nothing is selected, or the product has at least one selected term. */
function matchesAny(selected: string[], terms: Term[] | null | undefined): boolean {
  return selected.length === 0 || (terms ?? []).some((t) => selected.includes(t.slug));
}

/** Within a group any selected option matches; across groups every group must match. */
export function filterProducts(products: FilterableProduct[], criteria: ProductFilterCriteria): FilterableProduct[] {
  const { categories, sizes, colors, maxPrice } = criteria;
  return products.filter(
    (p) =>
      matchesAny(categories, p.productCategories?.nodes) &&
      matchesAny(sizes, p.allPaSizes?.nodes) &&
      matchesAny(colors, p.allPaColors?.nodes) &&
      (maxPrice === null || effectivePrice(p) <= maxPrice),
  );
}

/** A sorted copy; "default" keeps the store's order. */
export function sortProducts(products: FilterableProduct[], sort: ProductSort): FilterableProduct[] {
  switch (sort) {
    case "price-low":
      return products.toSorted((a, b) => effectivePrice(a) - effectivePrice(b));
    case "price-high":
      return products.toSorted((a, b) => effectivePrice(b) - effectivePrice(a));
    case "newest":
      return products.toSorted((a, b) => b.databaseId - a.databaseId);
    default:
      return [...products];
  }
}

/** Slider step that keeps roughly 10–40 stops whatever the price level. */
export function priceStepFor(maxPrice: number): number {
  if (maxPrice > 2000) return 100;
  if (maxPrice > 200) return 50;
  return 10;
}

/** Slider ceiling: the most expensive product rounded up to the step, never below one step. */
export function priceCeilingFor(products: FilterableProduct[]): { ceiling: number; step: number } {
  const max = Math.max(0, ...products.map(effectivePrice));
  const step = priceStepFor(max);
  return { ceiling: Math.max(step, Math.ceil(max / step) * step), step };
}
