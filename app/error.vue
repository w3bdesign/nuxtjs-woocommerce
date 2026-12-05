<script setup lang="ts">
import type { NuxtError } from "#app";

const { error } = defineProps<{ error: NuxtError }>();

const notFound = computed(() => error.statusCode === 404);
useSeoMeta({ title: () => (notFound.value ? "Page not found" : "Something went wrong") });

const goHome = () => clearError({ redirect: "/" });
</script>

<template>
  <NuxtLayout>
    <div class="shell grid min-h-[60dvh] content-center gap-8 py-20">
      <p aria-hidden="true" class="price font-display text-[clamp(6rem,20vw,14rem)] leading-[0.8] font-extrabold tracking-[-0.04em] text-line-strong">
        {{ error.statusCode }}
      </p>
      <div class="max-w-xl">
        <h1 class="text-headline font-extrabold">
          {{ notFound ? "This page isn't on the shelf." : "Something went wrong on our side." }}
        </h1>
        <p class="mt-4 text-ink-2">
          {{ notFound ? "The link may be old, or the product may have been removed." : "Try again in a moment. If it keeps happening, the store's API may be unreachable." }}
        </p>
        <div class="mt-8 flex flex-wrap gap-3">
          <BaseButton @click="goHome">Back to the shop</BaseButton>
          <BaseButton to="/search" variant="ghost">Search products</BaseButton>
        </div>
      </div>
    </div>
  </NuxtLayout>
</template>
