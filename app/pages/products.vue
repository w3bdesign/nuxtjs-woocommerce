<script setup lang="ts">
useSeoMeta({ title: "Shop", description: "Every product in the store." });

const { data: products, status } = await useProducts(48);
</script>

<template>
  <div class="shell pt-10 lg:pt-16">
    <div class="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-5">
      <h1 class="text-display font-extrabold">Shop</h1>
      <p v-if="products" class="price text-sm text-ink-2">
        {{ products.length }} {{ products.length === 1 ? "product" : "products" }}
      </p>
    </div>
    <ProductGrid :products :pending="status === 'pending'" />
  </div>
</template>
