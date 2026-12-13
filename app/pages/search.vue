<script setup lang="ts">
import { computed, watch } from "vue";
import { useProductSearch } from "~/composables/useProductSearch";

useSeoMeta({ title: "Search", description: "Search the store." });

const route = useRoute();
const router = useRouter();
const routeQuery = computed(() => typeof route.query.q === "string" ? route.query.q : "");
const { query, result, loading, failed, run } = useProductSearch(24, routeQuery.value, (q) => {
  if (q !== routeQuery.value) {
    void router.replace({ query: q ? { q } : {} });
  }
});
watch(routeQuery, (q) => {
  if (q !== query.value.trim()) {
    query.value = q;
  }
});

const products = computed(() => result.value?.products ?? []);
const count = computed(() => result.value?.total ?? products.value.length);
const input = useTemplateRef<HTMLInputElement>("input");
onMounted(() => input.value?.focus());
</script>

<template>
  <div class="shell pt-10 lg:pt-16">
    <h1 class="sr-only">Search</h1>
    <form role="search" class="border-b border-ink" @submit.prevent="run()">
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
        {{ count }}{{ result.total == null && result.next != null ? "+" : "" }} {{ count === 1 ? "result" : "results" }} for “{{ query }}”
      </template>
    </p>

    <ClientOnly>
      <template v-if="query.trim()">
        <ProductGrid v-if="products.length || (loading && !result)" :products :pending="loading && !result" />
        <div v-else-if="result && result.next == null && !loading && !failed" class="py-10">
          <p class="font-display text-title font-bold">No matches for “{{ query }}”.</p>
          <p class="mt-2 text-sm text-ink-2">Check the spelling, or try a broader word.</p>
          <BaseButton to="/products" variant="ghost" class="mt-6">See all products</BaseButton>
        </div>
        <div v-if="result?.next != null || failed" class="mt-10 text-center">
          <BaseButton variant="ghost" :loading @click="run(result?.next != null)">
            {{ failed ? "Try again" : "Load more products" }}
          </BaseButton>
        </div>
      </template>
    </ClientOnly>
  </div>
</template>
