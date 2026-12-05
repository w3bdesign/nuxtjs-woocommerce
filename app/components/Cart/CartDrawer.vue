<script setup lang="ts">
const open = useCartDrawer();
const cart = useCartStore();
const { items, count, isEmpty, status } = storeToRefs(cart);
</script>

<template>
  <BaseSheet v-model:open="open" label="Shopping cart">
    <template #default="{ close }">
      <div class="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
        <h2 class="font-display text-lg font-extrabold">
          Cart <span class="price ml-1 font-sans text-sm font-normal text-ink-2">{{ count }}</span>
        </h2>
        <button type="button" class="-mr-2 grid size-10 place-items-center" aria-label="Close cart" @click="close">
          <Icon name="lucide:x" class="size-5" />
        </button>
      </div>

      <div v-if="isEmpty" class="flex flex-1 flex-col items-start justify-center gap-4 px-5">
        <p class="font-display text-headline font-extrabold">Your cart is empty.</p>
        <p class="text-sm text-ink-2">
          {{ status === "loading" ? "Checking for items saved on this device…" : "Add something you like and it will wait for you here." }}
        </p>
        <BaseButton to="/products" variant="ghost">Browse the shop</BaseButton>
      </div>

      <template v-else>
        <ul class="flex-1 divide-y divide-line overflow-y-auto overscroll-contain px-5">
          <CartLineItem v-for="item in items" :key="item.key" :item compact />
        </ul>
        <div class="shrink-0 space-y-4 border-t border-line bg-paper px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <CartTotals />
          <BaseButton to="/checkout" size="lg" block>Checkout</BaseButton>
          <NuxtLink to="/cart" class="block text-center text-xs text-ink-2 underline-offset-4 hover:text-ink hover:underline">
            View full cart
          </NuxtLink>
        </div>
      </template>
    </template>
  </BaseSheet>
</template>
