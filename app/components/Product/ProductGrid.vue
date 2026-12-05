<script setup lang="ts">
import type { ProductSummary } from "~/types/woo";

const { products, pending = false, eagerCount = 4, headingLevel = 2 } = defineProps<{
  products: ProductSummary[] | null | undefined;
  pending?: boolean;
  eagerCount?: number;
  headingLevel?: 2 | 3;
}>();
</script>

<template>
  <ul
    v-if="pending && !products?.length"
    class="grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 md:grid-cols-3 lg:gap-x-8 xl:grid-cols-4"
    aria-busy="true"
    aria-label="Loading products"
  >
    <li v-for="n in 4" :key="n">
      <div class="aspect-[4/5] animate-pulse rounded-xs bg-paper-2" />
      <div class="mx-auto mt-4 h-4 w-2/3 animate-pulse rounded-xs bg-paper-2" />
    </li>
  </ul>

  <ul v-else-if="products?.length" class="grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 md:grid-cols-3 lg:gap-x-8 xl:grid-cols-4">
    <li v-for="(product, index) in products" :key="product.databaseId">
      <ProductCard :product :eager="index < eagerCount" :heading-level />
    </li>
  </ul>

  <div v-else class="rounded-sm border border-line px-6 py-16 text-center">
    <p class="font-display text-title font-bold">Nothing here yet</p>
    <p class="mx-auto mt-2 max-w-sm text-sm text-ink-2">
      Products added in WooCommerce show up here automatically.
    </p>
    <BaseButton to="/products" variant="ghost" class="mt-6">See all products</BaseButton>
  </div>
</template>
