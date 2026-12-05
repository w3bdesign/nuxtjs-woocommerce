<script setup lang="ts">
import type { ProductVariation } from "~/types/woo";

const selected = defineModel<number | null>({ required: true });
const { variations, productName } = defineProps<{
  variations: ProductVariation[];
  productName: string;
}>();

const id = useId();

/** "Shirt - Blue, Large" → "Blue, Large" */
const labelFor = (variation: ProductVariation) =>
  variation.name.startsWith(`${productName} - `) ? variation.name.slice(productName.length + 3) : variation.name;

const isAvailable = (variation: ProductVariation) =>
  variation.purchasable !== false && variation.stockStatus !== "OUT_OF_STOCK";
</script>

<template>
  <fieldset>
    <legend :id class="mb-3 text-sm font-medium">Option</legend>
    <div class="flex flex-wrap gap-2" role="radiogroup" :aria-labelledby="id">
      <label
        v-for="variation in variations"
        :key="variation.databaseId"
        class="relative inline-flex h-11 cursor-pointer items-center rounded-xs border px-4 text-sm transition-colors
          has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink"
        :class="[
          selected === variation.databaseId ? 'border-ink bg-ink text-paper' : 'border-line-strong hover:border-ink',
          !isAvailable(variation) && 'cursor-not-allowed text-ink-2 line-through opacity-60',
        ]"
      >
        <input
          v-model="selected"
          type="radio"
          class="sr-only"
          :name="id"
          :value="variation.databaseId"
          :disabled="!isAvailable(variation)"
        >
        {{ labelFor(variation) }}
        <span v-if="!isAvailable(variation)" class="sr-only">(sold out)</span>
      </label>
    </div>
  </fieldset>
</template>
