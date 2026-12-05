<script setup lang="ts">
const quantity = defineModel<number>({ required: true });

const { min = 1, max, disabled = false, label = "Quantity", size = "md" } = defineProps<{
  min?: number;
  max?: number | null;
  disabled?: boolean;
  label?: string;
  size?: "sm" | "md";
}>();

const id = useId();
// Fixed widths, not aspect-square: an aspect-ratio width only resolves after the flex row stretches
// the buttons to full height, too late for the fieldset's own width, so the + used to overflow it.
const buttonWidth = computed(() => (size === "sm" ? "w-9" : "w-14"));
const canDecrement = computed(() => !disabled && quantity.value > min);
const canIncrement = computed(() => !disabled && (max == null || quantity.value < max));

function step(delta: number) {
  const next = quantity.value + delta;
  if (next < min || (max != null && next > max)) return;
  quantity.value = next;
}

function onInput(event: Event) {
  const value = Number.parseInt((event.target as HTMLInputElement).value, 10);
  if (Number.isNaN(value)) return;
  quantity.value = Math.min(Math.max(value, min), max ?? Number.POSITIVE_INFINITY);
}
</script>

<template>
  <fieldset
    class="m-0 inline-flex shrink-0 items-stretch rounded-xs border border-line-strong p-0"
    :class="[size === 'sm' ? 'h-9' : 'h-14', disabled && 'opacity-60']"
    :aria-label="label"
  >
    <button
      type="button"
      class="grid shrink-0 place-items-center text-ink-2 transition-colors hover:text-ink disabled:opacity-35"
      :class="buttonWidth"
      :disabled="!canDecrement"
      :aria-label="`Decrease ${label.toLowerCase()}`"
      @click="step(-1)"
    >
      <Icon name="lucide:minus" class="size-4" />
    </button>
    <label :for="id" class="sr-only">{{ label }}</label>
    <input
      :id
      :value="quantity"
      type="number"
      inputmode="numeric"
      :min
      :max="max ?? undefined"
      :disabled
      class="price w-10 bg-transparent text-center text-sm font-medium [appearance:textfield] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
      @change="onInput"
    >
    <button
      type="button"
      class="grid shrink-0 place-items-center text-ink-2 transition-colors hover:text-ink disabled:opacity-35"
      :class="buttonWidth"
      :disabled="!canIncrement"
      :aria-label="`Increase ${label.toLowerCase()}`"
      @click="step(1)"
    >
      <Icon name="lucide:plus" class="size-4" />
    </button>
  </fieldset>
</template>
