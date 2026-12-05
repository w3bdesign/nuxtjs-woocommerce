<script setup lang="ts">
import type { Product } from "~/types/woo";

const { product } = defineProps<{ product: Product }>();

const cart = useCartStore();
const drawerOpen = useCartDrawer();
const toast = useToast();

const variations = computed(() => product.variations?.nodes ?? []);
const hasVariations = computed(() => variations.value.length > 0);

// Default to the first purchasable variation; re-evaluated when the product changes.
const selectedId = ref<number | null>(null);
watch(
  variations,
  (list) => {
    selectedId.value = list.find((v) => v.purchasable !== false && v.stockStatus !== "OUT_OF_STOCK")?.databaseId ?? null;
  },
  { immediate: true },
);
const selected = computed(() => variations.value.find((v) => v.databaseId === selectedId.value) ?? null);

const quantity = ref(1);
const priced = computed(() => selected.value ?? product);
const stockStatus = computed(() => selected.value?.stockStatus ?? product.stockStatus ?? "IN_STOCK");
const stockQuantity = computed(() => selected.value?.stockQuantity ?? product.stockQuantity ?? null);
const soldOut = computed(() => stockStatus.value === "OUT_OF_STOCK" || (hasVariations.value && !selected.value));

const stockLabel = computed(() => {
  if (stockStatus.value === "OUT_OF_STOCK") return "Sold out";
  if (stockStatus.value === "ON_BACKORDER") return "Available on backorder";
  if (stockQuantity.value != null && stockQuantity.value <= 5) return `Only ${stockQuantity.value} left`;
  return "In stock";
});

// Hide descriptions that only repeat the product name (or each other).
const plain = (html?: string | null) => stripHtml(html).toLowerCase();
const showShort = computed(() => !!product.shortDescription && plain(product.shortDescription) !== plain(product.name));
const showDetails = computed(
  () =>
    !!product.description &&
    plain(product.description) !== plain(product.name) &&
    plain(product.description) !== plain(product.shortDescription),
);

const category = computed(() => product.productCategories?.nodes.find((c) => c.slug !== "uncategorized"));

async function addToCart() {
  try {
    await cart.addToCart(product.databaseId, quantity.value, selected.value?.databaseId);
    drawerOpen.value = true;
  } catch (e) {
    toast.show(e instanceof Error ? e.message.replace(/^GraphQL error:\s*/i, "") : "Could not add to cart.", "error");
  }
}
</script>

<template>
  <article class="shell grid gap-8 pt-6 pb-10 md:grid-cols-12 md:gap-10 lg:pt-10">
    <div class="md:col-span-7">
      <div class="aspect-[4/5] overflow-hidden rounded-xs bg-paper-2 md:sticky md:top-24">
        <ProductImage
          :image="product.image"
          :alt="product.name"
          :view-transition="`product-image-${product.slug}`"
          sizes="xs:100vw md:58vw"
          loading="eager"
          class="size-full object-cover"
        />
      </div>
      <ul v-if="product.galleryImages?.nodes.length" class="mt-4 grid grid-cols-2 gap-4">
        <li v-for="(image, i) in product.galleryImages.nodes" :key="i" class="aspect-[4/5] overflow-hidden rounded-xs bg-paper-2">
          <ProductImage :image :alt="`${product.name}, image ${i + 2}`" sizes="xs:50vw md:30vw" class="size-full object-cover" />
        </li>
      </ul>
    </div>

    <div class="md:col-span-5 md:pt-4">
      <nav aria-label="Breadcrumb" class="text-xs text-ink-2">
        <ol class="flex items-center gap-1.5">
          <li><NuxtLink to="/products" class="hover:text-ink hover:underline">Products</NuxtLink></li>
          <template v-if="category">
            <li aria-hidden="true">/</li>
            <li><NuxtLink :to="`/category/${category.slug}`" class="hover:text-ink hover:underline">{{ category.name }}</NuxtLink></li>
          </template>
        </ol>
      </nav>

      <h1 class="mt-4 text-headline font-extrabold">{{ product.name }}</h1>

      <ProductPrice
        class="mt-5"
        size="lg"
        :price="priced.price"
        :regular-price="priced.regularPrice"
        :sale-price="priced.salePrice"
        :on-sale="priced.onSale"
      />

      <!-- Descriptions are sanitized with sanitize-html in useProduct() before they reach this component. -->
      <div v-if="showShort" class="prose-woo mt-6 text-sm" v-html="product.shortDescription" />

      <div class="mt-8 space-y-6 border-t border-line pt-8">
        <ProductVariationPicker v-if="hasVariations" v-model="selectedId" :variations :product-name="product.name" />

        <p class="flex items-center gap-2 text-sm" :class="stockStatus === 'OUT_OF_STOCK' ? 'text-danger' : 'text-ink-2'">
          <span class="size-2 rounded-full" :class="stockStatus === 'OUT_OF_STOCK' ? 'bg-danger' : 'bg-success'" aria-hidden="true" />
          {{ stockLabel }}
        </p>

        <div class="flex gap-3">
          <BaseQuantityStepper v-model="quantity" :max="stockQuantity" :disabled="soldOut" />
          <BaseButton size="lg" block :loading="cart.adding" :disabled="soldOut" @click="addToCart">
            {{ soldOut ? "Sold out" : "Add to cart" }}
          </BaseButton>
        </div>
      </div>

      <section v-if="showDetails" class="mt-12 border-t border-line pt-8" aria-labelledby="details-heading">
        <h2 id="details-heading" class="font-sans text-sm font-medium">Details</h2>
        <div class="prose-woo mt-4" v-html="product.description" />
      </section>
    </div>
  </article>
</template>
