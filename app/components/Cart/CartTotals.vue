<script setup lang="ts">
const { totals } = storeToRefs(useCartStore());
const { format, parse } = usePrice();

const rows = computed(() => [
  { label: "Subtotal", value: totals.value.subtotal, show: true },
  { label: "Discount", value: totals.value.discountTotal, show: (parse(totals.value.discountTotal) ?? 0) > 0 },
  { label: "Shipping", value: totals.value.shippingTotal, show: (parse(totals.value.shippingTotal) ?? 0) > 0 },
]);
</script>

<template>
  <dl class="space-y-2 text-sm">
    <template v-for="row in rows" :key="row.label">
      <div v-if="row.show" class="flex justify-between text-ink-2">
        <dt>{{ row.label }}</dt>
        <dd class="price">{{ format(row.value) }}</dd>
      </div>
    </template>
    <div class="flex items-baseline justify-between border-t border-line pt-3 text-base font-semibold">
      <dt>Total</dt>
      <dd class="price text-title">{{ format(totals.total) }}</dd>
    </div>
    <p v-if="(parse(totals.totalTax) ?? 0) > 0" class="text-right text-xs text-ink-2">
      Includes {{ format(totals.totalTax) }} tax
    </p>
  </dl>
</template>
