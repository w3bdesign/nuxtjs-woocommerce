<script setup lang="ts">
import type { ProductSort } from "~/composables/useProductFilters";

useSeoMeta({ title: "Products", description: "Every product in the store." });

const { data: products, status } = await useFilterableProducts();
const filters = useProductFilters(products);
const { filtered, activeCount, sortBy } = filters;

const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: "default", label: "Default" },
  { value: "price-low", label: "Price: low to high" },
  { value: "price-high", label: "Price: high to low" },
  { value: "newest", label: "Newest" },
];

/** Below md the sidebar folds away behind a "Filters" button. */
const filtersOpen = ref(false);
</script>

<template>
  <div class="shell pt-10 lg:pt-16">
    <div class="mb-8 flex flex-wrap items-baseline justify-between gap-4">
      <h1 class="text-display font-bold">
        Products
        <span v-if="products" class="price text-title font-normal text-ink-2">({{ filtered.length }})</span>
      </h1>
      <div class="flex items-center gap-3">
        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-xs border border-line-strong px-3 text-sm hover:border-ink md:hidden"
          aria-controls="product-filters"
          :aria-expanded="filtersOpen"
          @click="filtersOpen = !filtersOpen"
        >
          <Icon name="lucide:sliders-horizontal" class="size-4" />
          Filters<span v-if="activeCount" class="price">({{ activeCount }})</span>
        </button>
        <label for="product-sort" class="sr-only sm:not-sr-only sm:text-sm sm:text-ink-2">Sort by</label>
        <select
          id="product-sort"
          v-model="sortBy"
          class="h-10 rounded-xs border border-line-strong bg-paper px-3 text-sm hover:border-ink focus:border-ink"
        >
          <option v-for="option in SORT_OPTIONS" :key="option.value" :value="option.value">{{ option.label }}</option>
        </select>
      </div>
    </div>

    <div class="grid gap-10 md:grid-cols-[14rem_1fr] lg:grid-cols-[16rem_1fr] lg:gap-12">
      <aside
        id="product-filters"
        aria-label="Filters"
        class="md:block"
        :class="filtersOpen ? 'block border-b border-line pb-8 md:border-0 md:pb-0' : 'hidden'"
      >
        <div class="md:sticky md:top-28">
          <ProductFilters
            v-model:categories="filters.selectedCategories.value"
            v-model:sizes="filters.selectedSizes.value"
            v-model:colors="filters.selectedColors.value"
            v-model:max-price="filters.maxPrice.value"
            :category-options="filters.categories.value"
            :size-options="filters.sizes.value"
            :color-options="filters.colors.value"
            :price-ceiling="filters.priceCeiling.value"
            :price-step="filters.priceStep.value"
            :active-count="activeCount"
            @reset="filters.reset"
          />
        </div>
      </aside>

      <div class="min-w-0">
        <div v-if="products?.length && !filtered.length" class="rounded-sm border border-line px-6 py-16 text-center">
          <p class="font-display text-title font-bold">No products match these filters.</p>
          <p class="mx-auto mt-2 max-w-sm text-sm text-ink-2">Try a higher price or fewer options.</p>
          <BaseButton variant="ghost" class="mt-6" @click="filters.reset">Reset filters</BaseButton>
        </div>
        <ProductGrid v-else :products="filtered" :pending="status === 'pending'" narrow />
      </div>
    </div>
  </div>
</template>
