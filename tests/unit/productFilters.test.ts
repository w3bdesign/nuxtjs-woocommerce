import { describe, expect, it } from "vitest";
import { ref } from "vue";
import { useProductFilters } from "~/composables/useProductFilters";
import type { FilterableProduct } from "~/types/woo";
import {
  collectFilterOptions,
  effectivePrice,
  filterProducts,
  priceCeilingFor,
  priceStepFor,
  sortProducts,
  type ProductFilterCriteria,
} from "~/utils/productFilters";

const term = (name: string) => ({ name, slug: name.toLowerCase() });

// Prices are written the way WooGraphQL returns them for a NOK store.
const tee: FilterableProduct = {
  databaseId: 1,
  name: "Tee",
  slug: "tee",
  price: "kr&nbsp;199,00",
  productCategories: { nodes: [term("Shirts")] },
  allPaSizes: { nodes: [term("S"), term("M")] },
  allPaColors: { nodes: [term("Red")] },
};
const hoodie: FilterableProduct = {
  databaseId: 2,
  name: "Hoodie",
  slug: "hoodie",
  onSale: true,
  price: "kr&nbsp;899,00",
  regularPrice: "kr&nbsp;899,00",
  salePrice: "kr&nbsp;499,00",
  productCategories: { nodes: [term("Shirts"), term("Winter")] },
  allPaSizes: { nodes: [term("L")] },
  allPaColors: { nodes: [term("Navy")] },
};
const cap: FilterableProduct = {
  databaseId: 3,
  name: "Cap",
  slug: "cap",
  type: "VARIABLE",
  price: "kr&nbsp;99,00 - kr&nbsp;149,00",
  productCategories: { nodes: [term("Accessories")] },
  allPaSizes: { nodes: [] },
  allPaColors: { nodes: [term("Navy"), term("Red")] },
};
const bare: FilterableProduct = { databaseId: 4, name: "Gift card", slug: "gift-card", price: null };

const products = [tee, hoodie, cap, bare];
const none: ProductFilterCriteria = { categories: [], sizes: [], colors: [], maxPrice: null };
const names = (list: FilterableProduct[]) => list.map((p) => p.name);

describe("effectivePrice", () => {
  it("uses the price when the product is not on sale", () => {
    expect(effectivePrice(tee)).toBe(199);
  });

  it("uses the sale price when the product is on sale", () => {
    expect(effectivePrice(hoodie)).toBe(499);
  });

  it("uses the lower bound of a price range", () => {
    expect(effectivePrice(cap)).toBe(99);
  });

  it("treats a missing price as 0", () => {
    expect(effectivePrice(bare)).toBe(0);
  });
});

describe("collectFilterOptions", () => {
  it("lists each term once with a product count, sorted by name", () => {
    expect(collectFilterOptions(products, (p) => p.allPaColors?.nodes)).toEqual([
      { name: "Navy", slug: "navy", count: 2 },
      { name: "Red", slug: "red", count: 2 },
    ]);
  });

  it("returns an empty list when no product has the attribute", () => {
    expect(collectFilterOptions([bare], (p) => p.allPaSizes?.nodes)).toEqual([]);
  });
});

describe("filterProducts", () => {
  it("returns every product when nothing is selected", () => {
    expect(filterProducts(products, none)).toEqual(products);
  });

  it("matches any selected option within a group", () => {
    expect(names(filterProducts(products, { ...none, categories: ["winter", "accessories"] }))).toEqual(["Hoodie", "Cap"]);
  });

  it("requires every group to match", () => {
    expect(names(filterProducts(products, { ...none, sizes: ["s"], colors: ["red"] }))).toEqual(["Tee"]);
    expect(filterProducts(products, { ...none, sizes: ["l"], colors: ["red"] })).toEqual([]);
  });

  it("excludes products without the attribute once that group has a selection", () => {
    expect(filterProducts(products, { ...none, sizes: ["s", "m", "l"] })).not.toContain(cap);
  });

  it("keeps products at or below the max price", () => {
    expect(names(filterProducts(products, { ...none, maxPrice: 199 }))).toEqual(["Tee", "Cap", "Gift card"]);
  });

  it("compares the sale price, not the regular price, against the max price", () => {
    expect(filterProducts(products, { ...none, maxPrice: 500 })).toContain(hoodie);
  });
});

describe("sortProducts", () => {
  it("sorts by price, low to high, using sale prices and range lower bounds", () => {
    expect(names(sortProducts(products, "price-low"))).toEqual(["Gift card", "Cap", "Tee", "Hoodie"]);
  });

  it("sorts by price, high to low", () => {
    expect(names(sortProducts(products, "price-high"))).toEqual(["Hoodie", "Tee", "Cap", "Gift card"]);
  });

  it("sorts newest first by database id", () => {
    expect(names(sortProducts(products, "newest"))).toEqual(["Gift card", "Cap", "Hoodie", "Tee"]);
  });

  it("keeps the store's order by default and never mutates the input", () => {
    const input = [...products];
    const sorted = sortProducts(input, "default");
    expect(sorted).toEqual(products);
    expect(sorted).not.toBe(input);
    sortProducts(input, "price-high");
    expect(input).toEqual(products);
  });
});

describe("price slider range", () => {
  it.each([
    [0, 10],
    [200, 10],
    [699, 50],
    [2000, 50],
    [2499, 100],
  ])("uses a step suited to a max price of %i", (max, step) => {
    expect(priceStepFor(max)).toBe(step);
  });

  it("rounds the most expensive product up to the step", () => {
    expect(priceCeilingFor([tee, { ...tee, databaseId: 9, price: "kr&nbsp;699,00" }])).toEqual({ ceiling: 700, step: 50 });
  });

  it("keeps an exact multiple of the step", () => {
    expect(priceCeilingFor([{ ...tee, price: "kr&nbsp;700,00" }])).toEqual({ ceiling: 700, step: 50 });
  });

  it("never drops below one step, even with no priced products", () => {
    expect(priceCeilingFor([])).toEqual({ ceiling: 10, step: 10 });
    expect(priceCeilingFor([bare])).toEqual({ ceiling: 10, step: 10 });
  });
});

describe("useProductFilters", () => {
  it("derives options and the price range from the products", () => {
    const filters = useProductFilters(products);
    expect(filters.categories.value.map((c) => c.slug)).toEqual(["accessories", "shirts", "winter"]);
    expect(filters.sizes.value.map((s) => s.slug)).toEqual(["l", "m", "s"]);
    expect(filters.priceCeiling.value).toBe(500);
  });

  it("counts each selected option, and a price limit below the ceiling", () => {
    const filters = useProductFilters(products);
    filters.selectedCategories.value = ["shirts"];
    filters.selectedColors.value = ["red", "navy"];
    expect(filters.activeCount.value).toBe(3);

    // A limit at the ceiling hides nothing, so it is not counted.
    filters.maxPrice.value = filters.priceCeiling.value;
    expect(filters.activeCount.value).toBe(3);
    filters.maxPrice.value = 300;
    expect(filters.activeCount.value).toBe(4);
  });

  it("filters, then sorts", () => {
    const filters = useProductFilters(products);
    filters.selectedColors.value = ["navy", "red"];
    filters.sortBy.value = "price-high";
    expect(names(filters.filtered.value)).toEqual(["Hoodie", "Tee", "Cap"]);
  });

  it("reset clears every filter but keeps the sort order", () => {
    const filters = useProductFilters(products);
    filters.selectedCategories.value = ["winter"];
    filters.selectedSizes.value = ["l"];
    filters.selectedColors.value = ["navy"];
    filters.maxPrice.value = 100;
    filters.sortBy.value = "newest";
    filters.reset();
    expect(filters.activeCount.value).toBe(0);
    expect(filters.maxPrice.value).toBeNull();
    expect(filters.sortBy.value).toBe("newest");
    expect(filters.filtered.value).toHaveLength(products.length);
  });

  it("follows changes to the product list", () => {
    const list = ref<FilterableProduct[] | null>(null);
    const filters = useProductFilters(list);
    expect(filters.filtered.value).toEqual([]);
    list.value = [tee, hoodie];
    expect(names(filters.filtered.value)).toEqual(["Tee", "Hoodie"]);
    expect(filters.colors.value.map((c) => c.slug)).toEqual(["navy", "red"]);
  });
});
