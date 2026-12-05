<script setup lang="ts">
import type { RouteLocationRaw } from "vue-router";

const {
  to,
  type = "button",
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  block = false,
} = defineProps<{
  /** When set, renders a NuxtLink instead of a <button>. */
  to?: RouteLocationRaw;
  type?: "button" | "submit" | "reset";
  variant?: "primary" | "accent" | "ghost";
  size?: "md" | "lg";
  loading?: boolean;
  disabled?: boolean;
  block?: boolean;
}>();

const classes = computed(() => [
  "group relative inline-flex items-center justify-center gap-2 rounded-xs font-medium whitespace-nowrap select-none",
  "transition-[background-color,color,transform,border-color] duration-200 ease-out active:translate-y-px",
  "disabled:cursor-not-allowed disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45",
  size === "lg" ? "h-14 px-7 text-base" : "h-11 px-5 text-sm",
  block && "w-full",
  {
    primary: "bg-ink text-paper hover:bg-ink/85",
    accent: "bg-accent text-accent-ink hover:bg-[color-mix(in_oklch,var(--color-accent),black_8%)]",
    ghost: "border border-line-strong text-ink hover:border-ink hover:bg-ink/[0.04]",
  }[variant],
]);
</script>

<template>
  <NuxtLink v-if="to" :to :class="classes" :aria-disabled="disabled || undefined">
    <slot />
  </NuxtLink>
  <button v-else :type :class="classes" :disabled="disabled || loading" :aria-busy="loading || undefined">
    <span :class="loading && 'invisible'" class="inline-flex items-center gap-2"><slot /></span>
    <svg
      v-if="loading"
      class="absolute size-5 animate-spin"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity=".25" stroke-width="2.5" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
    </svg>
  </button>
</template>
