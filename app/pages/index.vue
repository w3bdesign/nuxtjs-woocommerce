<script setup lang="ts">
useSeoMeta({
  title: "Home",
  description: "A headless WooCommerce storefront built with Nuxt 4 and Vue 3.",
});

const { data: products, status } = await useProducts(24);
const { data: categories } = await useCategories();

const featured = computed(() => products.value?.find((p) => p.onSale) ?? products.value?.[0] ?? null);
// The featured product already has the hero plate; don't list it twice.
const rest = computed(() => products.value?.filter((p) => p.databaseId !== featured.value?.databaseId) ?? []);

const query = ref("");
const searchShop = () => navigateTo({ path: "/search", query: query.value.trim() ? { q: query.value.trim() } : {} });
</script>

<template>
  <div>
    <HomeHero :featured />

    <!-- Bento row: panorama + content-sized category index, unequal cells crossing the fold. -->
    <div class="shell grid grid-cols-1 gap-4 md:grid-cols-12">
      <figure class="m-0 flex flex-col gap-2" :class="categories?.length ? 'md:col-span-8' : 'md:col-span-12'">
        <NuxtImg
          src="/images/Hero3.jpg"
          alt="A tan leather three-seat sofa against a pale wall"
          width="1350"
          height="385"
          sizes="xs:100vw md:66vw 2xl:960px"
          loading="eager"
          fetchpriority="high"
          class="aspect-[16/9] w-full rounded-xs object-cover md:aspect-auto md:h-[26rem] lg:h-[30rem]"
        />
        <figcaption class="text-xs text-ink-2">
          Demo photograph bundled with the starter. Replace it in <code>public/images</code>.
        </figcaption>
      </figure>

      <section
        v-if="categories?.length"
        class="flex min-w-0 flex-col rounded-xs bg-paper-2 p-6 md:col-span-4 md:self-start"
        aria-labelledby="categories-heading"
      >
        <h2 id="categories-heading" class="text-title font-extrabold">Browse by category</h2>
        <ul class="mt-6 border-t border-ink">
          <li v-for="category in categories.slice(0, 5)" :key="category.slug" class="border-b border-line">
            <NuxtLink
              :to="`/category/${category.slug}`"
              class="group flex items-baseline justify-between gap-4 py-4 transition-[padding] duration-300 ease-out-expo hover:pl-2"
            >
              <span class="font-display text-lg font-bold group-hover:underline">{{ category.name }}</span>
              <span v-if="category.count" class="price text-sm text-ink-2">{{ category.count }}</span>
            </NuxtLink>
          </li>
        </ul>
        <NuxtLink to="/categories" class="group mt-4 inline-flex items-center gap-2 text-sm font-medium">
          All categories
          <Icon name="lucide:arrow-right" class="size-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-1" />
        </NuxtLink>

        <form role="search" class="mt-10" @submit.prevent="searchShop">
          <label for="home-search" class="text-sm font-medium">Or search the shop</label>
          <div class="mt-2 flex h-12 items-center gap-2 rounded-xs border border-line-strong bg-paper pr-1 pl-3.5 focus-within:border-ink">
            <Icon name="lucide:search" class="size-4 shrink-0 text-ink-2" />
            <input
              id="home-search"
              v-model="query"
              type="search"
              enterkeyhint="search"
              placeholder="Product name"
              class="h-full min-w-0 flex-1 bg-transparent text-base placeholder:text-ink-2/70 focus:outline-none sm:text-sm [&::-webkit-search-cancel-button]:hidden"
            >
            <BaseButton type="submit" class="!h-10 !px-4">Search</BaseButton>
          </div>
        </form>
      </section>
    </div>

    <section v-if="rest.length || status === 'pending'" class="shell mt-20 lg:mt-28" aria-labelledby="catalogue-heading">
      <div class="mb-8 flex items-end justify-between gap-4 border-b border-ink pb-4">
        <h2 id="catalogue-heading" class="text-headline font-extrabold">More from the shop</h2>
        <NuxtLink to="/products" class="shrink-0 text-sm hover:underline">
          All products<span v-if="products?.length" class="price text-ink-2"> ({{ products.length }})</span>
        </NuxtLink>
      </div>
      <ProductGrid :products="rest.slice(0, 8)" :pending="status === 'pending'" :heading-level="3" />
    </section>
  </div>
</template>
