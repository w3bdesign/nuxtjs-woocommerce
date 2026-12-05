<script setup lang="ts">
const open = useMenu();
</script>

<template>
  <BaseSheet v-model:open="open" side="left" label="Menu">
    <template #default="{ close }">
      <div class="flex h-16 items-center justify-between border-b border-line px-4">
        <span class="font-display text-lg font-extrabold tracking-[-0.03em]">Nuxt WooCommerce</span>
        <button type="button" class="-mr-2 grid size-10 place-items-center" aria-label="Close menu" @click="close">
          <Icon name="lucide:x" class="size-5" />
        </button>
      </div>
      <nav aria-label="Mobile" class="flex-1 px-4 py-6">
        <ul>
          <li v-for="link in [{ to: '/', label: 'Home' }, ...NAV_LINKS]" :key="link.to" class="border-b border-line">
            <NuxtLink
              :to="link.to"
              class="flex items-center justify-between py-4 font-display text-title font-bold aria-[current=page]:underline"
            >
              {{ link.label }}
              <Icon name="lucide:arrow-right" class="size-5 text-ink-2" />
            </NuxtLink>
          </li>
        </ul>
      </nav>
      <p class="px-4 pb-6 text-xs text-ink-2">
        Open source on
        <a :href="SOURCE_URL" class="underline" target="_blank" rel="noopener">GitHub</a>
      </p>
    </template>
  </BaseSheet>
</template>
