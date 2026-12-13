<script setup lang="ts">
const route = useRoute("product-slug");
const slug = computed(() => route.params.slug);

const { data: product, status } = await useProduct(slug);

if (status.value === "success" && !product.value) {
  throw createError({ statusCode: 404, statusMessage: "Product not found", fatal: true });
}

const description = computed(() => stripHtml(product.value?.shortDescription || product.value?.description).slice(0, 160));

useSeoMeta({
  title: () => product.value?.name ?? "Product",
  description,
  ogTitle: () => product.value?.name,
  ogDescription: description,
  ogImage: () => product.value?.image?.sourceUrl ?? undefined,
});

const { currency } = useRuntimeConfig().public;
const productUrl = withSiteUrl(computed(() => `/product/${slug.value}`));

useSchemaOrg(computed(() => {
  const item = product.value;
  if (!item) return [];
  const category = item.productCategories?.nodes.find((c) => c.slug !== "uncategorized");
  return [
    productSchema(item, currency, productUrl.value),
    defineBreadcrumb({
      itemListElement: [
        { name: "Products", item: "/products" },
        ...(category ? [{ name: category.name, item: `/category/${category.slug}` }] : []),
        { name: item.name, item: productUrl.value },
      ],
    }),
  ];
}));
</script>

<template>
  <ProductDetail v-if="product" :product />
  <div v-else class="shell grid gap-10 pt-10 md:grid-cols-12" aria-busy="true">
    <div class="aspect-[4/5] animate-pulse rounded-xs bg-paper-2 md:col-span-7" />
    <div class="space-y-4 md:col-span-5">
      <div class="h-12 w-3/4 animate-pulse rounded-xs bg-paper-2" />
      <div class="h-6 w-1/3 animate-pulse rounded-xs bg-paper-2" />
    </div>
  </div>
</template>
