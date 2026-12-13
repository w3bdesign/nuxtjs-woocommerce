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

useSchemaOrg(computed(() => {
  if (!category.value) return [];
  return [defineBreadcrumb({
    itemListElement: [
      { name: "Categories", item: "/categories" },
      { name: category.value.name, item: `/category/${slug.value}` },
    ],
  })];
}));
</script>

<template>
  <div class="shell pt-10 lg:pt-16">
    <nav aria-label="Breadcrumb" class="mb-4 text-xs text-ink-2">
      <NuxtLink to="/categories" class="hover:text-ink hover:underline">Categories</NuxtLink>
    </nav>
    <div class="mb-10 flex flex-wrap items-baseline justify-between gap-4">
      <h1 class="text-display font-bold">{{ category?.name }}</h1>
      <p v-if="category" class="price text-sm text-ink-2">
        {{ category.products.length }} {{ category.products.length === 1 ? "product" : "products" }}
      </p>
    </div>
    <ProductGrid :products="category?.products" :pending="status === 'pending'" />
  </div>
</template>
