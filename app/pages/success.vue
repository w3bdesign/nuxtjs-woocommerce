<script setup lang="ts">
useSeoMeta({ title: "Order placed", robots: "noindex" });

const route = useRoute();
const orderNumber = computed(() => (typeof route.query.order === "string" ? route.query.order : null));
</script>

<template>
  <div class="shell pt-10 lg:pt-16">
    <section class="grid gap-10 rounded-xs bg-accent p-6 text-accent-ink md:grid-cols-12 md:p-12">
      <div class="md:col-span-8">
        <h1 class="text-display font-extrabold">Thank you. Your order is in.</h1>
        <p class="mt-6 max-w-lg">
          We've recorded your order and will collect payment on delivery.
          <template v-if="orderNumber">Your order number is <strong class="price">#{{ orderNumber }}</strong>.</template>
        </p>
      </div>
      <div class="flex items-end md:col-span-4 md:justify-end">
        <BaseButton to="/products">Keep shopping</BaseButton>
      </div>
    </section>
  </div>
</template>
