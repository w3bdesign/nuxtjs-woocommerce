<script setup lang="ts">
useSeoMeta({ title: "Checkout", robots: "noindex" });

const { items, isEmpty } = storeToRefs(useCartStore());
</script>

<template>
  <div class="shell pt-10 lg:pt-16">
    <h1 class="border-b border-ink pb-5 text-display font-extrabold">Checkout</h1>

    <ClientOnly>
      <div v-if="isEmpty" class="py-20">
        <p class="font-display text-headline font-extrabold">Nothing to check out yet.</p>
        <p class="mt-3 text-ink-2">Your cart is empty. Add a product first, then come back here.</p>
        <BaseButton to="/products" variant="ghost" class="mt-8">Browse the shop</BaseButton>
      </div>

      <div v-else class="grid gap-12 pt-10 md:grid-cols-12">
        <div class="md:col-span-7">
          <CheckoutForm />
        </div>
        <aside class="max-md:-order-1 md:col-span-5" aria-labelledby="summary-heading">
          <div class="rounded-xs bg-paper-2 p-6 md:sticky md:top-24">
            <h2 id="summary-heading" class="font-display text-title font-bold">Order summary</h2>
            <ul class="mt-2 divide-y divide-line">
              <CartLineItem v-for="item in items" :key="item.key" :item compact />
            </ul>
            <div class="mt-2 border-t border-line pt-5">
              <CartTotals />
            </div>
          </div>
        </aside>
      </div>

      <template #fallback>
        <div class="h-96 animate-pulse" aria-busy="true" />
      </template>
    </ClientOnly>
  </div>
</template>
