<script setup lang="ts">
import type { ProductSummary } from "~/types/woo";

const { product, eager = false, headingLevel = 2, variant = "card" } = defineProps<{
  product: ProductSummary;
  /** Load the image eagerly (above the fold). */
  eager?: boolean;
  /** Heading level for the product name, so cards nest correctly in each page outline. */
  headingLevel?: 2 | 3;
  /**
   * `card` for a dense grid; `entry` is a large catalogue entry (image beside
   * the name) used when the catalogue is small enough that a grid would look unfilled.
   */
  variant?: "card" | "entry";
}>();

const { discount } = usePrice();
const saving = computed(() => (product.onSale ? discount(product.regularPrice, product.salePrice) : null));
const heading = computed(() => `h${headingLevel}`);
</script>

<template>
  <article v-if="variant === 'entry'" class="group relative border-t border-line pt-6">
    <NuxtLink :to="`/product/${product.slug}`" class="grid gap-6 focus-visible:outline-none sm:grid-cols-12 sm:gap-10">
      <div class="relative aspect-[4/5] overflow-hidden rounded-xs bg-paper-2 sm:col-span-5 lg:col-span-4">
        <ProductImage
          :image="product.image"
          :alt="product.name"
          :view-transition="`product-image-${product.slug}`"
          sizes="xs:100vw sm:42vw lg:33vw"
          :loading="eager ? 'eager' : 'lazy'"
          class="size-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.035]"
        />
        <span v-if="saving" class="price absolute top-3 left-3 rounded-xs bg-accent px-2 py-1 text-xs font-semibold text-accent-ink">−{{ saving }}%</span>
      </div>
      <div class="flex flex-col sm:col-span-7 lg:col-span-8 lg:pt-2">
        <component :is="heading" class="text-headline font-extrabold group-hover:underline group-focus-visible:underline">
          {{ product.name }}
        </component>
        <ProductPrice
          class="mt-4"
          size="lg"
          :price="product.price"
          :regular-price="product.regularPrice"
          :sale-price="product.salePrice"
          :on-sale="product.onSale"
        />
        <span class="mt-8 inline-flex items-center gap-2 text-sm font-medium sm:mt-auto">
          View product
          <Icon name="lucide:arrow-right" class="size-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-1" />
        </span>
      </div>
    </NuxtLink>
  </article>

  <article v-else class="group @container relative">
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
      <div class="mt-3 flex flex-col gap-1 border-t border-line pt-3 @[16rem]:flex-row @[16rem]:items-baseline @[16rem]:justify-between @[16rem]:gap-4">
        <component :is="heading" class="font-sans text-sm font-medium group-hover:underline group-focus-visible:underline">
          {{ product.name }}
        </component>
        <ProductPrice
          class="shrink-0"
          :price="product.price"
          :regular-price="product.regularPrice"
          :sale-price="product.salePrice"
          :on-sale="product.onSale"
        />
      </div>
    </NuxtLink>
  </article>
</template>
