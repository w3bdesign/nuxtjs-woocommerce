<script setup lang="ts">
const year = new Date().getFullYear();
</script>

<template>
  <footer class="mt-24 border-t border-line">
    <div class="shell flex flex-col items-center justify-between gap-2 py-8 text-sm text-ink-2 sm:flex-row">
      <span>© {{ year }} Nuxt WooCommerce</span>
      <span>Demo store. Orders are not fulfilled.</span>
    </div>
  </footer>
</template>
