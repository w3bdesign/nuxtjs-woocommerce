import type { FilterableProduct, Term } from "~/types/woo";

export type ProductSort = "default" | "price-low" | "price-high" | "newest";

export interface FilterOption extends Term {
  count: number;
}

/** Unique terms across all products, with how many products carry each, sorted by name. */
function collectTerms(products: FilterableProduct[], pick: (p: FilterableProduct) => Term[] | undefined): FilterOption[] {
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
function matchesAny(selected: string[], terms: Term[] | undefined): boolean {
  return selected.length === 0 || (terms ?? []).some((t) => selected.includes(t.slug));
}

/**
 * Client-side filtering and sorting for the /products page: categories, a
 * maximum price, sizes and colours. Variable products are filtered and sorted
 * by their lowest price.
 */
export function useProductFilters(products: MaybeRefOrGetter<FilterableProduct[] | null | undefined>) {
  const { parse } = usePrice();

  const all = computed(() => toValue(products) ?? []);
  const priceOf = (p: FilterableProduct) => parse(p.onSale && p.salePrice ? p.salePrice : p.price) ?? 0;

  const categories = computed(() => collectTerms(all.value, (p) => p.productCategories?.nodes));
  const sizes = computed(() => collectTerms(all.value, (p) => p.allPaSizes?.nodes));
  const colors = computed(() => collectTerms(all.value, (p) => p.allPaColors?.nodes));

  /** Slider ceiling: the most expensive product, rounded up to a tidy step. */
  const priceStep = computed(() => {
    const max = Math.max(0, ...all.value.map(priceOf));
    return max > 2000 ? 100 : max > 200 ? 50 : 10;
  });
  const priceCeiling = computed(() => {
    const max = Math.max(0, ...all.value.map(priceOf));
    return Math.max(priceStep.value, Math.ceil(max / priceStep.value) * priceStep.value);
  });

  const selectedCategories = ref<string[]>([]);
  const selectedSizes = ref<string[]>([]);
  const selectedColors = ref<string[]>([]);
  /** null means "no price limit", so the slider starts at the ceiling whatever the catalogue holds. */
  const maxPrice = ref<number | null>(null);
  const sortBy = ref<ProductSort>("default");

  const activeCount = computed(
    () =>
      selectedCategories.value.length +
      selectedSizes.value.length +
      selectedColors.value.length +
      (maxPrice.value !== null && maxPrice.value < priceCeiling.value ? 1 : 0),
  );

  const filtered = computed(() => {
    const limit = maxPrice.value;
    const result = all.value.filter(
      (p) =>
        matchesAny(selectedCategories.value, p.productCategories?.nodes) &&
        matchesAny(selectedSizes.value, p.allPaSizes?.nodes) &&
        matchesAny(selectedColors.value, p.allPaColors?.nodes) &&
        (limit === null || priceOf(p) <= limit),
    );
    switch (sortBy.value) {
      case "price-low":
        return result.toSorted((a, b) => priceOf(a) - priceOf(b));
      case "price-high":
        return result.toSorted((a, b) => priceOf(b) - priceOf(a));
      case "newest":
        return result.toSorted((a, b) => b.databaseId - a.databaseId);
      default:
        return result;
    }
  });

  function reset() {
    selectedCategories.value = [];
    selectedSizes.value = [];
    selectedColors.value = [];
    maxPrice.value = null;
  }

  return {
    categories,
    sizes,
    colors,
    priceCeiling,
    priceStep,
    selectedCategories,
    selectedSizes,
    selectedColors,
    maxPrice,
    sortBy,
    activeCount,
    filtered,
    reset,
  };
}
