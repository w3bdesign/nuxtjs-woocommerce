<script setup lang="ts">
/** The brand mark from `public/favicon.svg` beside the wordmark. Size both through classes. */
defineProps<{ markClass?: string }>();
</script>

<template>
  <span class="inline-flex items-center gap-2">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 60 41"
      aria-hidden="true"
      focusable="false"
      class="w-auto shrink-0"
      :class="markClass ?? 'h-6'"
    >
      <path
        fill="#80eec0"
        fill-rule="evenodd"
        d="M26.37,2.16a4.36,4.36,0,0,0-7.53,0L0.62,33.54a4.31,4.31,0,0,0,3.76,6.48H18.62a4.17,4.17,0,0,1-.88-5.27L31.54,11.06Z"
      />
      <path fill="#00dc82" d="M37.94,9.04a3.63,3.63,0,0,1,6.23,0L59.28,34.72a3.54,3.54,0,0,1-3.12,5.3H25.95a3.54,3.54,0,0,1-3.12-5.3Z" />
    </svg>
    <span>Nuxt WooCommerce</span>
  </span>
</template>
