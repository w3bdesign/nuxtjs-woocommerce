<template>
  <div class="flex min-h-dvh flex-col">
    <a
      href="#main"
      class="sr-only z-50 rounded-xs bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
    >Skip to content</a>
    <LayoutHeader />
    <main id="main" class="flex-1">
      <slot />
    </main>
    <LayoutFooter />
    <LayoutMenu />
    <!-- Cart state lives in localStorage + the client session, so render it client-side only. -->
    <ClientOnly>
      <LazyCartDrawer />
    </ClientOnly>
    <BaseToastHost />
  </div>
</template>
