<script setup lang="ts">
useSeoMeta({ title: "Categories", description: "Browse the store by category." });

const { data: categories, status } = await useCategories();
</script>

<template>
  <div class="shell pt-10 lg:pt-16">
    <h1 class="mb-10 text-display font-bold">Categories</h1>

    <ul v-if="categories?.length" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <li v-for="category in categories" :key="category.slug">
        <NuxtLink
          :to="`/category/${category.slug}`"
          class="group flex h-full items-center justify-between gap-4 rounded-sm border border-line px-6 py-5 transition-colors hover:border-ink"
        >
          <span class="text-lg font-semibold group-hover:underline">{{ category.name }}</span>
          <span v-if="category.count" class="price shrink-0 text-sm text-ink-2">
            {{ category.count }} {{ category.count === 1 ? "product" : "products" }}
          </span>
        </NuxtLink>
      </li>
    </ul>
    <p v-else-if="status === 'pending'" class="py-10 text-ink-2">Loading categories…</p>
    <p v-else class="py-10 text-ink-2">No categories with products yet.</p>
  </div>
</template>
