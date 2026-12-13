<script setup lang="ts">
import { ref } from "vue";

const cart = useCartStore();
const { count } = storeToRefs(cart);
const drawerOpen = useCartDrawer();
const menuOpen = useMenu();
const searchOpen = ref(false);

// Header gains a backdrop only after the page has scrolled under it.
const scrolled = ref(false);
const onScroll = () => (scrolled.value = window.scrollY > 8);
onMounted(() => {
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
});
onBeforeUnmount(() => window.removeEventListener("scroll", onScroll));

// Bump the count badge whenever the quantity rises (animate-bump is a v4 theme token).
const bump = ref(false);
watch(count, (next, prev) => {
  if (next > prev) bump.value = true;
});
</script>

<template>
  <header
    class="sticky top-0 z-40 border-b transition-[background-color,border-color,backdrop-filter] duration-300"
    :class="scrolled ? 'border-line bg-paper/85 backdrop-blur-md' : 'border-transparent bg-paper'"
  >
    <div class="shell flex h-16 items-center gap-3 md:h-20 md:gap-6">
      <button
        type="button"
        class="-ml-2 grid size-10 place-items-center md:hidden"
        aria-label="Open menu"
        :aria-expanded="menuOpen"
        @click="menuOpen = true"
      >
        <Icon name="lucide:menu" class="size-5" />
      </button>

      <NuxtLink
        to="/"
        aria-label="Nuxt WooCommerce home"
        class="flex items-center font-display text-lg font-extrabold tracking-[-0.02em] whitespace-nowrap md:text-xl"
      >
        <LayoutLogo mark-class="h-6 md:h-8" />
      </NuxtLink>

      <nav aria-label="Primary" class="ml-auto hidden md:block">
        <ul class="flex items-center gap-7 text-[0.9375rem] font-medium">
          <li v-for="link in NAV_LINKS.filter((link) => link.to !== '/search')" :key="link.to">
            <NuxtLink
              :to="link.to"
              class="relative py-2 text-ink-2 transition-colors hover:text-ink focus-visible:text-ink aria-[current=page]:text-ink after:absolute after:inset-x-0 after:-bottom-px after:h-px after:origin-left after:scale-x-0 after:bg-ink after:transition-transform after:duration-500 after:ease-out-expo hover:after:scale-x-100 focus-visible:after:scale-x-100 aria-[current=page]:after:scale-x-100 motion-reduce:after:transition-none"
            >
              {{ link.label }}
            </NuxtLink>
          </li>
        </ul>
      </nav>

      <div class="ml-auto flex items-center gap-1 md:ml-1 md:gap-8">
        <button
          type="button"
          aria-label="Search"
          aria-haspopup="dialog"
          :aria-expanded="searchOpen"
          class="grid size-10 place-items-center text-ink-2 hover:text-ink md:w-auto md:text-[0.9375rem] md:font-medium"
          @click="searchOpen = true"
        >
          <span class="flex md:hidden">
            <Icon name="lucide:search" class="size-5" />
          </span>
          <span class="hidden md:inline">Search</span>
        </button>
        <button
          type="button"
          class="relative -mr-2 flex h-10 items-center gap-2 rounded-xs px-2 text-sm font-medium"
          :aria-label="`Open cart, ${count} ${count === 1 ? 'item' : 'items'}`"
          @click="drawerOpen = true"
        >
          <Icon name="lucide:shopping-cart" class="size-5" />
          <span class="hidden sm:inline">Cart</span>
          <!-- Below sm the badge sits on the icon's corner so the bar fits a 360px phone. -->
          <ClientOnly>
            <span
              class="price grid place-items-center rounded-full text-xs font-semibold absolute -top-0.5 -right-1 h-5 min-w-5 px-1 sm:static sm:h-6 sm:min-w-6 sm:px-1.5"
              :class="[count > 0 ? 'bg-accent text-accent-ink' : 'bg-paper-2 text-ink-2', bump && 'animate-bump']"
              @animationend="bump = false"
            >{{ count }}</span>
            <template #fallback>
              <span class="grid place-items-center rounded-full bg-paper-2 text-xs text-ink-2 absolute -top-0.5 -right-1 h-5 min-w-5 px-1 sm:static sm:h-6 sm:min-w-6 sm:px-1.5">0</span>
            </template>
          </ClientOnly>
        </button>
      </div>
    </div>
    <LayoutSearch v-model:open="searchOpen" />
  </header>
</template>
