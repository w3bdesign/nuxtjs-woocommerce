// Explicit imports (instead of Nuxt auto-imports) so the unit tests can load this file without Nuxt.
import { computed, ref, toValue, type MaybeRefOrGetter } from "vue";
import type { FilterableProduct } from "~/types/woo";
import {
  collectFilterOptions,
  filterProducts,
  priceCeilingFor,
  sortProducts,
  type ProductSort,
} from "~/utils/productFilters";

/**
 * Reactive state for the /products filters: categories, a maximum price, sizes,
 * colours and the sort order. The logic lives in `app/utils/productFilters.ts`.
 */
export function useProductFilters(products: MaybeRefOrGetter<FilterableProduct[] | null | undefined>) {
  const all = computed(() => toValue(products) ?? []);

  const categories = computed(() => collectFilterOptions(all.value, (p) => p.productCategories?.nodes));
  const sizes = computed(() => collectFilterOptions(all.value, (p) => p.allPaSizes?.nodes));
  const colors = computed(() => collectFilterOptions(all.value, (p) => p.allPaColors?.nodes));

  const priceRange = computed(() => priceCeilingFor(all.value));
  const priceCeiling = computed(() => priceRange.value.ceiling);
  const priceStep = computed(() => priceRange.value.step);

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

  const filtered = computed(() =>
    sortProducts(
      filterProducts(all.value, {
        categories: selectedCategories.value,
        sizes: selectedSizes.value,
        colors: selectedColors.value,
        maxPrice: maxPrice.value,
      }),
      sortBy.value,
    ),
  );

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
