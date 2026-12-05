<script setup lang="ts">
const { price, regularPrice, salePrice, onSale = false, size = "md" } = defineProps<{
  price?: string | null;
  regularPrice?: string | null;
  salePrice?: string | null;
  onSale?: boolean | null;
  size?: "md" | "lg";
}>();

const { format, parse, isRange } = usePrice();

const current = computed(() => (onSale && salePrice ? salePrice : price));
const showWas = computed(() => {
  if (!onSale || !regularPrice || isRange(regularPrice)) return false;
  const was = parse(regularPrice);
  const now = parse(current.value);
  return was !== null && now !== null && was > now;
});
</script>

<template>
  <p class="price flex flex-wrap items-baseline gap-x-2" :class="size === 'lg' ? 'text-title font-semibold' : 'text-sm font-medium'">
    <span v-if="isRange(current)" class="sr-only">From</span>
    <span v-if="isRange(current)" aria-hidden="true" class="font-normal text-ink-2" :class="size === 'lg' ? 'text-base' : 'text-xs'">from</span>
    <span>{{ format(current) }}</span>
    <template v-if="showWas">
      <span class="sr-only">, was</span>
      <s class="font-normal text-ink-2" :class="size === 'lg' ? 'text-base' : 'text-xs'">{{ format(regularPrice) }}</s>
    </template>
  </p>
</template>
