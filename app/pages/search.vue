<script setup lang="ts">
import { SEARCH_PRODUCTS_QUERY } from "~/graphql/queries";
import type { ProductSummary } from "~/types/woo";

interface AlgoliaProduct {
  objectID: string;
  product_name: string;
  product_image?: string;
  regular_price?: string;
  sale_price?: string;
  on_sale?: boolean;
}

interface AlgoliaClient {
  initIndex(name: string): {
    search(query: string, options: { hitsPerPage: number }): Promise<{ hits: AlgoliaProduct[]; nbHits: number }>;
  };
}

useSeoMeta({ title: "Search", description: "Search the store." });

const route = useRoute();
const router = useRouter();
const { indexName } = useRuntimeConfig().public;
const { $apollo, $algolia } = useNuxtApp();
// The Algolia module skips plugin registration when either build credential is missing.
const algolia = $algolia as AlgoliaClient | undefined;
const result = shallowRef<{ products: ProductSummary[]; count: number; hasMore: boolean } | null>(null);

const query = ref(typeof route.query.q === "string" ? route.query.q : "");
const loading = ref(false);
const failed = ref(false);

/**
 * The indexer does not store slugs, so derive WordPress' default slug from
 * the product name (lowercase, accents stripped, non-alphanumerics → "-").
 */
const slugify = (name: string) =>
  name.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function toProduct(hit: AlgoliaProduct): ProductSummary {
  return {
    databaseId: Number(hit.objectID),
    name: hit.product_name,
    slug: slugify(hit.product_name),
    onSale: hit.on_sale ?? false,
    image: hit.product_image ? { sourceUrl: hit.product_image } : null,
    price: hit.sale_price || hit.regular_price || null,
    regularPrice: hit.regular_price ?? null,
    salePrice: hit.sale_price ?? null,
  };
}

async function search(q: string) {
  if (algolia) {
    const index = algolia.initIndex(indexName || "dfweb");
    const { hits, nbHits } = await index.search(q, { hitsPerPage: 24 });
    return { products: hits.map(toProduct), count: nbHits, hasMore: false };
  }

  const { data } = await $apollo.query<{
    products: { nodes: ProductSummary[]; pageInfo: { hasNextPage: boolean } };
  }>({
    query: SEARCH_PRODUCTS_QUERY,
    variables: { search: q },
    fetchPolicy: "no-cache",
  });
  if (!data?.products) throw new Error("The store returned no search data.");
  const { nodes, pageInfo } = data.products;
  return { products: nodes, count: nodes.length, hasMore: pageInfo.hasNextPage };
}

const products = computed(() => result.value?.products ?? []);

/** Algolia answers an empty query with every product, so an empty box shows nothing instead. */
function clearResults() {
  result.value = null;
  loading.value = false;
  failed.value = false;
}

async function run(q: string) {
  if (!q.trim()) {
    clearResults();
    return;
  }
  loading.value = true;
  failed.value = false;
  try {
    const response = await search(q);
    // Ignore responses for a query the box no longer holds (cleared, or typed past).
    if (q === query.value) result.value = response;
  } catch {
    if (q === query.value) {
      result.value = null;
      failed.value = true;
    }
  } finally {
    if (q === query.value) loading.value = false;
  }
}

let timer: ReturnType<typeof setTimeout> | undefined;
watch(query, (q) => {
  clearTimeout(timer);
  if (!q.trim()) {
    clearResults();
    void router.replace({ query: {} });
    return;
  }
  timer = setTimeout(() => {
    void router.replace({ query: { q } });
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
      <template v-if="!query.trim()">Start typing to search the store.</template>
      <template v-else-if="failed">Search is unavailable right now. Try again in a moment.</template>
      <template v-else-if="loading && !result">Searching…</template>
      <template v-else-if="result">
        {{ result.count }}{{ result.hasMore ? "+" : "" }} {{ result.count === 1 ? "result" : "results" }} for “{{ query }}”
      </template>
    </p>

    <ClientOnly>
      <template v-if="query.trim()">
        <ProductGrid v-if="products.length || (loading && !result)" :products :pending="loading && !result" />
        <div v-else-if="result && !loading && !failed" class="py-10">
          <p class="font-display text-title font-bold">No matches for “{{ query }}”.</p>
          <p class="mt-2 text-sm text-ink-2">Check the spelling, or try a broader word.</p>
          <BaseButton to="/products" variant="ghost" class="mt-6">See all products</BaseButton>
        </div>
      </template>
    </ClientOnly>
  </div>
</template>
