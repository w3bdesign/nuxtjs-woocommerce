<script setup lang="ts">
import type { CartItem } from "~/types/woo";

const { item, compact = false } = defineProps<{ item: CartItem; compact?: boolean }>();

const cart = useCartStore();
const toast = useToast();
const { format } = usePrice();

const busy = computed(() => cart.pending.has(item.key));
const highlight = computed(() => cart.lastAddedKey === item.key);
const optionLabel = computed(() => {
  const name = item.variation?.name;
  return name?.startsWith(`${item.product.name} - `) ? name.slice(item.product.name.length + 3) : null;
});

// Writable computed: the stepper edits a local value that commits to the server.
const quantity = computed({
  get: () => item.quantity,
  set: (value: number) => {
    cart.updateQuantity(item.key, value).catch(() => toast.show("Couldn't update quantity. Try again.", "error"));
  },
});

function remove() {
  cart.removeItem(item.key).catch(() => toast.show("Couldn't remove item. Try again.", "error"));
}
</script>

<template>
  <li
    class="flex gap-4 py-5 transition-opacity"
    :class="[busy && 'opacity-60', highlight && 'animate-flash -mx-3 rounded-xs px-3']"
    @animationend="cart.lastAddedKey = null"
  >
    <NuxtLink :to="`/product/${item.product.slug}`" class="shrink-0 overflow-hidden rounded-xs bg-paper-2" :class="compact ? 'h-24 w-20' : 'h-32 w-26'">
      <ProductImage :image="item.variation?.image ?? item.product.image" :alt="item.product.name" sizes="120px" class="size-full object-cover" />
    </NuxtLink>
    <div class="flex min-w-0 flex-1 flex-col">
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <NuxtLink :to="`/product/${item.product.slug}`" class="text-sm font-medium break-words hover:underline">
            {{ item.product.name }}
          </NuxtLink>
          <p v-if="optionLabel" class="mt-0.5 text-xs text-ink-2">{{ optionLabel }}</p>
        </div>
        <p class="price shrink-0 text-sm font-medium">{{ format(item.total) }}</p>
      </div>
      <div class="mt-auto flex items-center justify-between pt-3">
        <BaseQuantityStepper v-model="quantity" size="sm" :min="1" :disabled="busy" :label="`Quantity of ${item.product.name}`" />
        <button type="button" class="text-xs text-ink-2 underline-offset-4 hover:text-ink hover:underline disabled:opacity-50" :disabled="busy" @click="remove">
          Remove<span class="sr-only"> {{ item.product.name }}</span>
        </button>
      </div>
    </div>
  </li>
</template>
