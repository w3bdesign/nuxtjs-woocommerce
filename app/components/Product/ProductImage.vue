<script setup lang="ts">
import type { WooImage } from "~/types/woo";

const { image, alt, viewTransition, sizes, loading = "lazy" } = defineProps<{
  image?: WooImage | null;
  alt: string;
  /** Shared view-transition-name so the image morphs between list and detail. */
  viewTransition?: string;
  sizes?: string;
  loading?: "lazy" | "eager";
}>();

const { placeholderImage } = useRuntimeConfig().public;
const src = computed(() => image?.sourceUrl || placeholderImage || "");
</script>

<template>
  <NuxtImg
    v-if="src"
    :src
    :alt="image?.altText || alt"
    :sizes
    :loading
    :fetchpriority="loading === 'eager' ? 'high' : undefined"
    width="800"
    height="1000"
    :style="viewTransition ? { viewTransitionName: viewTransition, viewTransitionClass: 'product-image' } : undefined"
  />
  <div v-else class="grid size-full place-items-center text-ink-2">
    <Icon name="lucide:image" class="size-8" aria-hidden="true" />
    <span class="sr-only">{{ alt }}</span>
  </div>
</template>
