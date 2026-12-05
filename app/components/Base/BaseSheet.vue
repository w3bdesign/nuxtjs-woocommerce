<script setup lang="ts">
/**
 * Slide-over panel built on the native <dialog> element: focus trapping,
 * Escape to close, inert background and top-layer stacking come for free.
 * Enter/exit motion uses Tailwind v4's `open:`, `starting:` and
 * `transition-discrete` so the element can animate in and out of display:none.
 */
const open = defineModel<boolean>("open", { required: true });
const { side = "right", label } = defineProps<{ side?: "right" | "left"; label: string }>();

const dialog = useTemplateRef<HTMLDialogElement>("dialog");

watch(open, (value) => {
  const el = dialog.value;
  if (!el) return;
  if (value && !el.open) el.showModal();
  if (!value && el.open) el.close();
}, { flush: "post" });

// Close on route change (e.g. following a link inside the sheet).
const route = useRoute();
watch(() => route.fullPath, () => (open.value = false));

function onBackdrop(event: MouseEvent) {
  if (event.target === dialog.value) open.value = false;
}
</script>

<template>
  <dialog
    ref="dialog"
    :aria-label="label"
    class="m-0 h-dvh max-h-none w-full max-w-[28rem] bg-paper p-0 text-ink shadow-lift
      transition-[translate,overlay,display] transition-discrete duration-(--duration-base) ease-out-expo
      backdrop:bg-ink/35 backdrop:opacity-0 backdrop:transition-[opacity,overlay,display] backdrop:transition-discrete backdrop:duration-(--duration-base)
      open:translate-x-0 open:backdrop:opacity-100 starting:open:backdrop:opacity-0"
    :class="side === 'right'
      ? 'ml-auto translate-x-full starting:open:translate-x-full'
      : 'mr-auto -translate-x-full starting:open:-translate-x-full'"
    @close="open = false"
    @click="onBackdrop"
    @keydown.esc.prevent="open = false"
  >
    <div class="flex h-full flex-col">
      <slot :close="() => (open = false)" />
    </div>
  </dialog>
</template>
