<script setup lang="ts">
const model = defineModel<string>({ default: "" });

const { label, error, type = "text", autofill, as = "input", optional = false, full = false } = defineProps<{
  label: string;
  error?: string;
  type?: string;
  /** HTML autofill token, forwarded to the control's `autocomplete` attribute. */
  autofill?: string;
  as?: "input" | "select";
  optional?: boolean;
  /** Span both columns of the form grid. */
  full?: boolean;
}>();

defineOptions({ inheritAttrs: false });

const id = useId();
const errorId = `${id}-error`;
const control =
  "mt-1.5 h-12 w-full rounded-xs border bg-paper px-3.5 text-base transition-colors placeholder:text-ink-2/70 focus:outline-none sm:text-sm";
</script>

<template>
  <div :class="full && 'sm:col-span-2'">
    <label :for="id" class="flex justify-between text-sm font-medium">
      {{ label }}
      <span v-if="optional" class="font-normal text-ink-2">Optional</span>
    </label>
    <select
      v-if="as === 'select'"
      :id
      v-model="model"
      v-bind="$attrs"
      :autocomplete="autofill"
      :aria-invalid="!!error"
      :aria-describedby="error ? errorId : undefined"
      :class="[control, error ? 'border-danger focus:border-danger' : 'border-line-strong focus:border-ink']"
    >
      <slot />
    </select>
    <input
      v-else
      :id
      v-model="model"
      v-bind="$attrs"
      :type
      :autocomplete="autofill"
      :aria-invalid="!!error"
      :aria-describedby="error ? errorId : undefined"
      :class="[control, error ? 'border-danger focus:border-danger' : 'border-line-strong focus:border-ink']"
    >
    <p v-if="error" :id="errorId" class="mt-1.5 flex items-center gap-1.5 text-xs text-danger">
      <Icon name="lucide:circle-alert" class="size-3.5 shrink-0" />
      {{ error }}
    </p>
  </div>
</template>
