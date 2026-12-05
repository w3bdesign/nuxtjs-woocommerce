<script setup lang="ts">
useHead({
  bodyAttrs: { class: "bg-paper text-ink" },
});
</script>

<template>
  <NuxtLoadingIndicator color="var(--color-ink)" :height="2" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
