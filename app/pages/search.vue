<script setup lang="ts">
import type { ProductSummary } from "~/types/woo";

interface AlgoliaProduct {
  objectID: string;
  product_name: string;
  product_image?: string;
  regular_price?: string;
  sale_price?: string;
  on_sale?: boolean;
}

useSeoMeta({ title: "Search", description: "Search the store." });

const route = useRoute();
const router = useRouter();
const { indexName } = useRuntimeConfig().public;
const { result, search } = useAlgoliaSearch(indexName || "dfweb");

const query = ref(typeof route.query.q === "string" ? route.query.q : "");
const loading = ref(false);
const failed = ref(false);

/**
 * The indexer does not store slugs, so derive WordPress' default slug from
 * the product name (lowercase, accents stripped, non-alphanumerics → "-").
 */
const slugify = (name: string) =>
  name.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const products = computed<ProductSummary[]>(() =>
  ((result.value?.hits ?? []) as unknown as AlgoliaProduct[]).map((hit) => ({
    databaseId: Number(hit.objectID),
    name: hit.product_name,
    slug: slugify(hit.product_name),
    onSale: hit.on_sale ?? false,
    image: hit.product_image ? { sourceUrl: hit.product_image } : null,
    price: hit.sale_price || hit.regular_price || null,
    regularPrice: hit.regular_price ?? null,
    salePrice: hit.sale_price ?? null,
  })),
);

async function run(q: string) {
  loading.value = true;
  failed.value = false;
  try {
    await search({ query: q, requestOptions: { hitsPerPage: 24 } });
  } catch {
    failed.value = true;
  } finally {
    loading.value = false;
  }
}

let timer: ReturnType<typeof setTimeout> | undefined;
watch(query, (q) => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    void router.replace({ query: q ? { q } : {} });
    void run(q);
  }, 200);
});
onBeforeUnmount(() => clearTimeout(timer));

onMounted(() => run(query.value));

const input = useTemplateRef<HTMLInputElement>("input");
onMounted(() => input.value?.focus());
</script>

<template>
  <div class="shell pt-10 lg:pt-16">
    <h1 class="sr-only">Search</h1>
    <form role="search" class="border-b border-ink" @submit.prevent="run(query)">
      <label for="search-input" class="sr-only">Search products</label>
      <div class="flex items-center gap-4">
        <Icon name="lucide:search" class="size-7 shrink-0 text-ink-2 md:size-10" />
        <input
          id="search-input"
          ref="input"
          v-model="query"
          type="search"
          autocomplete="off"
          enterkeyhint="search"
          placeholder="Search products"
          class="h-20 w-full min-w-0 bg-transparent font-display text-headline font-extrabold placeholder:text-ink-2/50 focus:outline-none md:h-28 [&::-webkit-search-cancel-button]:hidden"
        >
        <button v-if="query" type="button" class="grid size-10 shrink-0 place-items-center text-ink-2 hover:text-ink" aria-label="Clear search" @click="query = ''">
          <Icon name="lucide:x" class="size-6" />
        </button>
      </div>
    </form>

    <p class="price mt-4 mb-10 text-sm text-ink-2" aria-live="polite">
      <template v-if="failed">Search is unavailable right now. Try again in a moment.</template>
      <template v-else-if="loading && !result">Searching…</template>
      <template v-else-if="result">
        {{ result.nbHits }} {{ result.nbHits === 1 ? "result" : "results" }}<template v-if="query"> for “{{ query }}”</template>
      </template>
    </p>

    <ClientOnly>
      <ProductGrid v-if="products.length || !query" :products :pending="loading && !result" />
      <div v-else-if="!loading && !failed" class="py-10">
        <p class="font-display text-title font-bold">No matches for “{{ query }}”.</p>
        <p class="mt-2 text-sm text-ink-2">Check the spelling, or try a broader word.</p>
        <BaseButton to="/products" variant="ghost" class="mt-6">See all products</BaseButton>
      </div>
    </ClientOnly>
  </div>
</template>
