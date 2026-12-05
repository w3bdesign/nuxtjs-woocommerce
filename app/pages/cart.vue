<script setup lang="ts">
useSeoMeta({ title: "Cart", robots: "noindex" });

const { items, count, isEmpty, status } = storeToRefs(useCartStore());
</script>

<template>
  <div class="shell pt-10 lg:pt-16">
    <div class="flex items-end justify-between gap-4 border-b border-ink pb-5">
      <h1 class="text-display font-extrabold">Cart</h1>
      <ClientOnly>
        <p class="price text-sm text-ink-2">{{ count }} {{ count === 1 ? "item" : "items" }}</p>
      </ClientOnly>
    </div>

    <ClientOnly>
      <div v-if="isEmpty" class="py-20">
        <p class="font-display text-headline font-extrabold">Your cart is empty.</p>
        <p class="mt-3 text-ink-2">
          {{ status === "loading" ? "Checking for items saved on this device…" : "Add something you like and it will wait for you here." }}
        </p>
        <BaseButton to="/products" variant="ghost" class="mt-8">Browse the shop</BaseButton>
      </div>

      <div v-else class="grid gap-10 pt-4 md:grid-cols-12">
        <ul class="divide-y divide-line md:col-span-7 lg:col-span-8">
          <CartLineItem v-for="item in items" :key="item.key" :item />
        </ul>
        <aside class="md:col-span-5 lg:col-span-4" aria-label="Order summary">
          <div class="space-y-5 rounded-xs bg-paper-2 p-6 md:sticky md:top-24">
            <CartTotals />
            <BaseButton to="/checkout" size="lg" block>Checkout</BaseButton>
            <p class="text-xs text-ink-2">Shipping and taxes are confirmed at checkout.</p>
          </div>
        </aside>
      </div>

      <template #fallback>
        <div class="h-64 animate-pulse" aria-busy="true" />
      </template>
    </ClientOnly>
  </div>
</template>
