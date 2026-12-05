<script setup lang="ts">
useSeoMeta({ title: "Categories", description: "Browse the store by category." });

const { data: categories, status } = await useCategories();
</script>

<template>
  <div class="shell pt-10 lg:pt-16">
    <h1 class="border-b border-ink pb-5 text-display font-extrabold">Categories</h1>

    <ul v-if="categories?.length">
      <li v-for="category in categories" :key="category.slug" class="border-b border-line">
        <NuxtLink
          :to="`/category/${category.slug}`"
          class="group flex items-baseline justify-between gap-6 py-6 transition-[padding] duration-300 ease-out-expo hover:pl-4 md:py-8"
        >
          <span class="font-display text-headline font-extrabold group-hover:underline">{{ category.name }}</span>
          <span class="price flex shrink-0 items-center gap-3 text-sm text-ink-2">
            <template v-if="category.count">{{ category.count }} {{ category.count === 1 ? "product" : "products" }}</template>
            <Icon name="lucide:arrow-right" class="size-5 transition-transform duration-300 ease-out-expo group-hover:translate-x-1" />
          </span>
        </NuxtLink>
      </li>
    </ul>
    <p v-else-if="status === 'pending'" class="py-10 text-ink-2">Loading categories…</p>
    <p v-else class="py-10 text-ink-2">No categories with products yet.</p>
  </div>
</template>
