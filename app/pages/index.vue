<script setup lang="ts">
useSeoMeta({
  title: "Home",
  description: "A headless WooCommerce storefront built with Nuxt 4 and Vue 3.",
});

const { data: products, status } = await useProducts(24);
</script>

<template>
  <div>
    <HomeHero />

    <section class="shell mt-12 md:mt-16" aria-labelledby="products-heading">
      <div class="mb-8 flex items-baseline justify-between gap-4">
        <h2 id="products-heading" class="text-headline font-bold">Products</h2>
        <NuxtLink to="/products" class="shrink-0 text-sm hover:underline">All products</NuxtLink>
      </div>
      <ProductGrid :products="products?.slice(0, 8)" :pending="status === 'pending'" :heading-level="3" />
    </section>
  </div>
</template>
