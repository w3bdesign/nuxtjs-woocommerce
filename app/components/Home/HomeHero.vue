<script setup lang="ts">
import type { ProductSummary } from "~/types/woo";

const { featured } = defineProps<{ featured?: ProductSummary | null }>();

const cart = useCartStore();
const drawerOpen = useCartDrawer();
const toast = useToast();
const { discount } = usePrice();

const isSimple = computed(() => featured?.type === "SIMPLE");
const saving = computed(() => (featured?.onSale ? discount(featured.regularPrice, featured.salePrice) : null));

async function addFeatured() {
  if (!featured) return;
  try {
    await cart.addToCart(featured.databaseId, 1);
    drawerOpen.value = true;
  } catch {
    toast.show("Could not add to cart. Try again.", "error");
  }
}
</script>

<template>
  <section aria-labelledby="hero-heading" class="shell grid gap-8 pt-10 pb-8 md:grid-cols-12 md:gap-10 md:pt-14">
    <div class="flex flex-col justify-end md:col-span-7 lg:col-span-8">
      <h1 id="hero-heading" class="max-w-[12ch] text-display font-extrabold">
        Good things, plainly&nbsp;sold.
      </h1>
      <div class="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
        <p class="max-w-md text-ink-2">
          Browse, add to your cart and check out. Every page here is served by Nuxt from a live WooCommerce store.
        </p>
        <NuxtLink to="/products" class="group inline-flex items-center gap-2 font-medium">
          Shop everything
          <Icon name="lucide:arrow-right" class="size-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-1" />
        </NuxtLink>
      </div>
    </div>

    <aside
      v-if="featured"
      class="flex flex-col rounded-xs bg-accent p-4 text-accent-ink md:col-span-5 lg:col-span-4"
      aria-label="Featured product"
    >
      <NuxtLink :to="`/product/${featured.slug}`" class="group grid grid-cols-[8rem_1fr] gap-4 sm:grid-cols-[10rem_1fr]">
        <div class="relative aspect-[4/5] overflow-hidden rounded-xs bg-paper">
          <ProductImage
            :image="featured.image"
            :alt="featured.name"
            :view-transition="`product-image-${featured.slug}`"
            sizes="160px"
            loading="eager"
            class="size-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
          />
          <span v-if="saving" class="price absolute top-2 left-2 rounded-xs bg-ink px-1.5 py-0.5 text-xs font-semibold text-accent">−{{ saving }}%</span>
        </div>
        <div class="flex flex-col pt-1">
          <h2 class="text-title font-extrabold group-hover:underline">{{ featured.name }}</h2>
          <ProductPrice
            class="mt-2 [&_s]:text-accent-ink/70"
            :price="featured.price"
            :regular-price="featured.regularPrice"
            :sale-price="featured.salePrice"
            :on-sale="featured.onSale"
          />
        </div>
      </NuxtLink>
      <BaseButton v-if="isSimple" class="mt-4" block :loading="cart.adding" @click="addFeatured">Add to cart</BaseButton>
      <BaseButton v-else class="mt-4" block :to="`/product/${featured.slug}`">Choose options</BaseButton>
    </aside>
  </section>
</template>
