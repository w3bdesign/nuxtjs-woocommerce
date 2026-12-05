<script setup lang="ts">
const year = new Date().getFullYear();
</script>

<template>
  <footer class="mt-32 border-t border-line">
    <div class="shell grid gap-10 py-14 md:grid-cols-12">
      <div class="md:col-span-6">
        <p class="font-display text-headline font-extrabold [font-variation-settings:'wdth'_80]">Nuxt WooCommerce</p>
        <p class="mt-4 max-w-sm text-sm text-ink-2">
          A headless WooCommerce storefront on Nuxt 4 and Vue 3. Everything here runs against a live store.
        </p>
      </div>
      <nav aria-label="Footer" class="text-sm md:col-span-3">
        <p class="mb-3 text-xs font-medium text-ink-2">Shop</p>
        <ul class="space-y-2">
          <li v-for="link in NAV_LINKS" :key="link.to">
            <NuxtLink :to="link.to" class="hover:underline">{{ link.label }}</NuxtLink>
          </li>
          <li><NuxtLink to="/cart" class="hover:underline">Bag</NuxtLink></li>
        </ul>
      </nav>
      <nav aria-labelledby="footer-project" class="text-sm md:col-span-3">
        <p id="footer-project" class="mb-3 text-xs font-medium text-ink-2">Project</p>
        <ul class="space-y-2">
          <li><a :href="SOURCE_URL" class="hover:underline" target="_blank" rel="noopener">Source on GitHub</a></li>
          <li><a href="https://nuxt.com" class="hover:underline" target="_blank" rel="noopener">Built with Nuxt</a></li>
        </ul>
      </nav>
    </div>
    <div class="shell flex flex-wrap justify-between gap-2 border-t border-line py-5 text-xs text-ink-2">
      <span>© {{ year }} Nuxt WooCommerce</span>
      <span>Demo store. Orders are not fulfilled.</span>
    </div>
  </footer>
</template>
