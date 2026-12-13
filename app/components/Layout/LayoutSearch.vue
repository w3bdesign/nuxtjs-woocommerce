<script setup lang="ts">
import { useProductSearch } from "~/composables/useProductSearch";

const open = defineModel<boolean>("open", { required: true });
const { query, loading, failed, result, run } = useProductSearch(5);
const suggestions = useTemplateRef<HTMLUListElement>("suggestions");
const input = useTemplateRef<HTMLInputElement>("input");

watch(open, (value) => {
  if (!value) query.value = "";
});

function focusSuggestion(index: number) {
  if (index < 0) input.value?.focus();
  else suggestions.value?.querySelectorAll("a")[index]?.focus();
}

async function showResults() {
  const q = query.value.trim();
  open.value = false;
  await navigateTo({ path: "/search", query: q ? { q } : {} });
}
</script>

<template>
  <BaseSheet v-model:open="open" label="Product search">
    <form role="search" class="flex items-center gap-3 border-b border-line px-5 py-4" @submit.prevent="showResults">
      <Icon name="lucide:search" class="size-5 shrink-0 text-ink-2" />
      <input
        ref="input"
        v-model="query"
        autofocus
        type="search"
        aria-label="Search products"
        placeholder="Search products"
        enterkeyhint="search"
        autocomplete="off"
        class="h-11 min-w-0 flex-1 bg-transparent text-lg"
        @keydown.down.prevent="focusSuggestion(0)"
      >
      <button type="button" aria-label="Close search" class="grid size-10 place-items-center" @click="open = false">
        <Icon name="lucide:x" class="size-5" />
      </button>
    </form>
    <div class="flex-1 overflow-y-auto px-5 py-6">
      <p role="status" class="text-sm text-ink-2">
        <template v-if="!query.trim()">Start typing to search the store.</template>
        <template v-else-if="loading">Searching…</template>
        <template v-else-if="failed">Search is unavailable right now.</template>
        <template v-else-if="result?.products.length">Suggested products</template>
        <template v-else>No matches for “{{ query }}”.</template>
      </p>
      <BaseButton v-if="failed" class="mt-4" variant="ghost" @click="run()">Try again</BaseButton>
      <ul v-if="result?.products.length" ref="suggestions" aria-label="Suggested products" class="mt-3 divide-y divide-line">
        <li v-for="(product, index) in result.products" :key="product.databaseId">
          <NuxtLink
            :to="`/product/${product.slug}`"
            class="flex items-center gap-4 py-3 hover:underline"
            @keydown.up.prevent="focusSuggestion(index - 1)"
            @keydown.down.prevent="focusSuggestion(index + 1)"
            @click="open = false"
          >
            <ProductImage :image="product.image" alt="" sizes="48px" class="h-15 w-12 shrink-0 rounded-xs bg-paper-2 object-cover" />
            <span class="flex-1 font-medium">{{ product.name }}</span>
            <ProductPrice :price="product.price" />
          </NuxtLink>
        </li>
      </ul>
    </div>
    <div class="border-t border-line p-5">
      <BaseButton block @click="showResults">{{ query.trim() ? "See all results" : "Open search page" }}</BaseButton>
    </div>
  </BaseSheet>
</template>
