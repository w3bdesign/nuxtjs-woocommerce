<script setup lang="ts">
const route = useRoute("category-slug");
const slug = computed(() => route.params.slug);

const { data: category, status } = await useCategory(slug);

if (status.value === "success" && !category.value) {
  throw createError({ statusCode: 404, statusMessage: "Category not found", fatal: true });
}

useSeoMeta({
  title: () => category.value?.name ?? "Category",
  description: () => stripHtml(category.value?.description) || `Products in ${category.value?.name ?? "this category"}.`,
});
</script>

<template>
  <div class="shell pt-10 lg:pt-16">
    <nav aria-label="Breadcrumb" class="mb-4 text-xs text-ink-2">
      <NuxtLink to="/categories" class="hover:text-ink hover:underline">Categories</NuxtLink>
    </nav>
    <div class="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-5">
      <h1 class="text-display font-extrabold">{{ category?.name }}</h1>
      <p v-if="category" class="price text-sm text-ink-2">
        {{ category.products.length }} {{ category.products.length === 1 ? "product" : "products" }}
      </p>
    </div>
    <ProductGrid :products="category?.products" :pending="status === 'pending'" />
  </div>
</template>
