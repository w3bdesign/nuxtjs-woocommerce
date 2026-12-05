<script setup lang="ts">
import type { FilterOption } from "~/composables/useProductFilters";

const selectedCategories = defineModel<string[]>("categories", { required: true });
const selectedSizes = defineModel<string[]>("sizes", { required: true });
const selectedColors = defineModel<string[]>("colors", { required: true });
const maxPrice = defineModel<number | null>("maxPrice", { required: true });

const { categoryOptions, sizeOptions, colorOptions, priceCeiling, priceStep, activeCount } = defineProps<{
  categoryOptions: FilterOption[];
  sizeOptions: FilterOption[];
  colorOptions: FilterOption[];
  priceCeiling: number;
  priceStep: number;
  activeCount: number;
}>();

const emit = defineEmits<{ reset: [] }>();

const { format } = usePrice();
const id = useId();

const priceValue = computed({
  get: () => maxPrice.value ?? priceCeiling,
  // Dragging back to the ceiling clears the limit, so new pricier products are never hidden.
  set: (value: number) => (maxPrice.value = value >= priceCeiling ? null : value),
});

/** The list with `slug` added, or removed when it is already there. */
const toggled = (list: string[], slug: string) => (list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug]);

const chip =
  "inline-flex h-10 items-center gap-2 rounded-xs border px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2";
</script>

<template>
  <div class="space-y-8">
    <fieldset v-if="categoryOptions.length">
      <legend class="mb-3 text-sm font-semibold">Category</legend>
      <ul class="space-y-1">
        <li v-for="category in categoryOptions" :key="category.slug">
          <label class="flex cursor-pointer items-center gap-3 py-1.5 text-sm">
            <input
              type="checkbox"
              class="size-4 shrink-0 cursor-pointer accent-ink"
              :value="category.slug"
              :checked="selectedCategories.includes(category.slug)"
              @change="selectedCategories = toggled(selectedCategories, category.slug)"
            >
            <span class="flex-1">{{ category.name }}</span>
            <span class="price text-xs text-ink-2">{{ category.count }}</span>
          </label>
        </li>
      </ul>
    </fieldset>

    <div>
      <label :for="`${id}-price`" class="mb-3 block text-sm font-semibold">Max price</label>
      <input
        :id="`${id}-price`"
        v-model.number="priceValue"
        type="range"
        min="0"
        :max="priceCeiling"
        :step="priceStep"
        class="w-full cursor-pointer accent-ink"
        :aria-valuetext="maxPrice === null ? 'Any price' : `Up to ${format(priceValue)}`"
      >
      <div class="price mt-1 flex justify-between text-xs text-ink-2">
        <span>{{ format(0) }}</span>
        <span>{{ maxPrice === null ? "Any price" : `Up to ${format(priceValue)}` }}</span>
      </div>
    </div>

    <fieldset v-if="sizeOptions.length">
      <legend class="mb-3 text-sm font-semibold">Size</legend>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="size in sizeOptions"
          :key="size.slug"
          type="button"
          :class="[chip, selectedSizes.includes(size.slug) ? 'border-ink bg-ink text-paper' : 'border-line-strong hover:border-ink']"
          :aria-pressed="selectedSizes.includes(size.slug)"
          @click="selectedSizes = toggled(selectedSizes, size.slug)"
        >
          {{ size.name }}
        </button>
      </div>
    </fieldset>

    <fieldset v-if="colorOptions.length">
      <legend class="mb-3 text-sm font-semibold">Colour</legend>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="color in colorOptions"
          :key="color.slug"
          type="button"
          :class="[chip, selectedColors.includes(color.slug) ? 'border-ink bg-ink text-paper' : 'border-line-strong hover:border-ink']"
          :aria-pressed="selectedColors.includes(color.slug)"
          @click="selectedColors = toggled(selectedColors, color.slug)"
        >
          <!-- Colour slugs are usually CSS colour names ("red", "navy"); unknown ones just show an empty ring. -->
          <span class="size-3.5 shrink-0 rounded-full border border-line-strong" :style="{ backgroundColor: color.slug }" aria-hidden="true" />
          {{ color.name }}
        </button>
      </div>
    </fieldset>

    <BaseButton variant="ghost" block :disabled="activeCount === 0" @click="emit('reset')">Reset filters</BaseButton>
  </div>
</template>
