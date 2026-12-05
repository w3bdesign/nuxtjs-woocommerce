<script setup lang="ts">
import type { ProductSummary } from "~/types/woo";

const { product, eager = false, headingLevel = 2 } = defineProps<{
  product: ProductSummary;
  /** Load the image eagerly (above the fold). */
  eager?: boolean;
  /** Heading level for the product name, so cards nest correctly in each page outline. */
  headingLevel?: 2 | 3;
}>();

const { discount } = usePrice();
const saving = computed(() => (product.onSale ? discount(product.regularPrice, product.salePrice) : null));
const heading = computed(() => `h${headingLevel}`);
</script>

<template>
  <article class="group relative">
    <NuxtLink :to="`/product/${product.slug}`" class="block focus-visible:outline-none">
      <div class="relative aspect-[4/5] overflow-hidden rounded-xs bg-paper-2">
        <ProductImage
          :image="product.image"
          :alt="product.name"
          :view-transition="`product-image-${product.slug}`"
          sizes="xs:50vw md:33vw xl:25vw"
          :loading="eager ? 'eager' : 'lazy'"
          class="size-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.035]"
        />
        <span v-if="saving" class="price absolute top-3 left-3 rounded-xs bg-accent px-2 py-1 text-xs font-semibold text-accent-ink">−{{ saving }}%</span>
      </div>
      <div class="mt-4 flex flex-col items-center gap-1 text-center">
        <component :is="heading" class="font-sans text-base font-semibold group-hover:underline group-focus-visible:underline">
          {{ product.name }}
        </component>
        <ProductPrice
          class="justify-center"
          :price="product.price"
          :regular-price="product.regularPrice"
          :sale-price="product.salePrice"
          :on-sale="product.onSale"
        />
      </div>
    </NuxtLink>
  </article>
</template>
